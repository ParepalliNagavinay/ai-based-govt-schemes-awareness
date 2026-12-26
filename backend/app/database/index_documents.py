"""Index scheme records or a supplied PDF after configuring the AI integration."""
import argparse
from pathlib import Path

from ..ai import vector_store
from ..main import all_schemes
from .seed_schemes import initialize

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", type=Path)
    parser.add_argument("--scheme-id", type=int)
    parser.add_argument("--source-title")
    parser.add_argument("--source-url")
    parser.add_argument("--department")
    parser.add_argument("--document-date")
    args = parser.parse_args()
    initialize()
    store = vector_store()
    from langchain_core.documents import Document
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    if args.pdf:
        if not args.scheme_id or not args.source_title:
            parser.error("PDF indexing requires --scheme-id and --source-title")
        import fitz
        with fitz.open(args.pdf) as pdf:
            metadata = {"scheme_id": args.scheme_id, "source_title": args.source_title}
            for key, value in [("source_url", args.source_url), ("department", args.department),
                               ("document_date", args.document_date)]:
                if value: metadata[key] = value
            docs = [Document(page_content=p.get_text(), metadata={**metadata, "page": p.number + 1}) for p in pdf]
        prefix = f"pdf:{args.scheme_id}:" + args.pdf.name
    else:
        docs = [Document(page_content=" | ".join(str(s[k]) for k in
                ["name", "state", "category", "status", "description", "benefits", "procedure"]),
                metadata={"scheme_id": s["id"], "source_title": s["source_title"]}) for s in all_schemes()]
        prefix = "scheme"
    chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150).split_documents(docs)
    store.add_documents(chunks, ids=[f"{prefix}:{i}" for i in range(len(chunks))])
    print(f"Indexed {len(chunks)} passages.")

if __name__ == "__main__":
    main()
