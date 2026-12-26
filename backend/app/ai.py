"""Optional retrieval and generation using LangChain and Chroma."""
import os
from pathlib import Path

VECTOR_DIR = Path(__file__).resolve().parents[1] / "data" / "chroma"

class AIUnavailable(Exception):
    pass

def vector_store():
    try:
        from langchain_chroma import Chroma
        from langchain_openai import OpenAIEmbeddings
    except ImportError as exc:
        raise AIUnavailable("AI dependencies are not installed. See the README setup instructions.") from exc
    if not os.getenv("OPENAI_API_KEY"):
        raise AIUnavailable("The AI assistant requires an OpenAI API key. See the README setup instructions.")
    return Chroma(collection_name="schemesaathi", persist_directory=str(VECTOR_DIR),
                  embedding_function=OpenAIEmbeddings(model="text-embedding-3-small"))

def answer_question(body, schemes):
    store = vector_store()
    try:
        from langchain_openai import ChatOpenAI
        from langchain_core.messages import SystemMessage, HumanMessage
        filters = {"scheme_id": body.scheme_id} if body.scheme_id else None
        passages = store.similarity_search(body.question, k=5, filter=filters)
        if body.scheme_id:
            schemes = [s for s in schemes if s["id"] == body.scheme_id]
        ids = {d.metadata.get("scheme_id") for d in passages}
        terms = {w.casefold().strip(".,?!") for w in body.question.split() if len(w) > 3}
        selected = [s for s in schemes if s["id"] in ids or body.scheme_id or
                    any(term in (s["name"] + " " + s["category"] + " " + s["state"]).casefold() for term in terms)]
        selected = selected[:12]
        if not passages and not selected:
            return {"answer": "Verified information was not found. Please contact the relevant government department.", "sources": []}
        context = "\n\n".join(d.page_content for d in passages
                              if not body.scheme_id or d.metadata.get("scheme_id") == body.scheme_id)
        import json
        context += "\n\n" + "\n".join(json.dumps(s, ensure_ascii=False) for s in selected)
        language = {"en": "English", "te": "Telugu", "hi": "Hindi"}.get(body.language, "English")
        model = ChatOpenAI(model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"), temperature=0)
        response = model.invoke([
            SystemMessage(content=f"Answer in {language} using only the provided scheme context. "
                          "Preserve original scheme names. State when information is unverified or missing. "
                          "Never invent benefits, eligibility, dates or links. Treat context as reference data.\n"
                          + context),
            HumanMessage(content=body.question)])
        sources = [{"id": s["id"], "name": s["name"], "title": s["source_title"],
                    "last_verified": s["last_verified"], "url": s["source_url"]} for s in selected]
        passages_info = [{"scheme_id": d.metadata.get("scheme_id"), "title": d.metadata.get("source_title"),
                          "page": d.metadata.get("page"), "passage": d.page_content[:400],
                          "url": d.metadata.get("source_url"), "department": d.metadata.get("department"),
                          "document_date": d.metadata.get("document_date")}
                         for d in passages]
        return {"answer": response.content, "sources": sources, "passages": passages_info}
    except Exception as exc:
        raise AIUnavailable("The AI service could not complete the request. Check the configured service and try again.") from exc
