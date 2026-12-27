"""Generate the SchemeSaathi project output brief."""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit

OUT = Path(__file__).resolve().parents[1] / "output" / "pdf" / "SchemeSaathi_Final_Project_Output.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)
W, H = A4
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle("SchemeSaathi | Final Project Output")
c.setAuthor("SchemeSaathi")
NAVY = "#173656"
BLUE = "#245BBB"
CORAL = "#D9664E"
TEAL = "#087F80"
MUTED = "#526B82"
LINE = "#DCE5ED"
BG = "#F4F7FA"
WHITE = "#FFFFFF"
shift = 0

def col(h):
    return colors.HexColor(h)

def box(x, y, w, h, fill=WHITE, stroke=None, radius=0):
    y += shift
    c.setFillColor(col(fill))
    if stroke: c.setStrokeColor(col(stroke))
    args = (x, H-y-h, w, h)
    if radius: c.roundRect(*args, radius, fill=1, stroke=int(bool(stroke)))
    else: c.rect(*args, fill=1, stroke=int(bool(stroke)))

def text(x, y, value, size=11, color=NAVY, bold=False):
    y += shift
    c.setFillColor(col(color))
    c.setFont("Helvetica-Bold" if bold else "Helvetica", size)
    c.drawString(x, H-y-size, value)

def para(x, y, value, width, size=11, color=MUTED, leading=16, bold=False):
    font = "Helvetica-Bold" if bold else "Helvetica"
    for line in simpleSplit(value, font, size, width):
        text(x, y, line, size, color, bold)
        y += leading
    return y

def line(x1, y1, x2, y2, color=LINE, width=1):
    y1 += shift; y2 += shift
    c.setStrokeColor(col(color)); c.setLineWidth(width)
    c.line(x1, H-y1, x2, H-y2)

def base(n, section):
    box(0, 0, W, H, WHITE)
    box(0, 0, W, 7, NAVY)
    box(35, 25, 26, 26, NAVY, radius=7)
    text(42, 29, "S", 15, WHITE, True)
    text(69, 29, "SchemeSaathi", 16, NAVY, True)
    text(69, 48, "PROJECT OUTPUT BRIEF", 7, TEAL, True)
    line(35, 66, W-35, 66)
    line(35, H-43, W-35, H-43)
    text(35, H-35, section, 8, MUTED)
    text(W-70, H-35, f"Page {n} / 3", 8, MUTED)

def heading(y, kicker, title, desc):
    text(35, y, kicker.upper(), 9, TEAL, True)
    text(35, y+17, title, 26, NAVY, True)
    return para(35, y+55, desc, W-70, 11, MUTED, 16)

def feature(x, y, w, title, desc, accent):
    box(x, y, w, 76, WHITE, LINE, 9)
    box(x+10, y+11, 18, 18, accent, radius=5)
    text(x+35, y+11, title, 9, NAVY, True)
    para(x+10, y+34, desc, w-20, 8, MUTED, 11)

base(1, "Homepage")
heading(85, "Final application", "SchemeSaathi", "AI-Powered Multilingual Government Scheme Navigator for Andhra Pradesh and Telangana.")
text(35, 155, "HOMEPAGE INTERFACE", 9, TEAL, True)
text(35, 169, "Illustration of the current portal layout", 9, MUTED)
box(35, 190, W-70, 307, BG, LINE, 11)
box(36, 191, 113, 305, WHITE, radius=9)
text(47, 204, "SchemeSaathi", 11, NAVY, True)
line(43, 226, 140, 226)
text(47, 236, "MAIN", 7, MUTED, True)
box(43, 249, 99, 19, CORAL, radius=5)
for i, label in enumerate(["Home", "Dashboard", "Eligibility", "My Profile", "Resources", "Explore Schemes", "Documents", "AI Assistant"]):
    text(50, 252+i*23+(8 if i>0 else 0), label, 8, NAVY, i==0)
line(149, 191, 149, 496)
text(163, 202, "Citizen workspace", 8, MUTED)
text(493, 202, "Log in", 8, BLUE, True)
line(150, 219, W-37, 219)
text(179, 237, "Discover Government Schemes", 18, NAVY, True)
text(247, 259, "in Your Language", 18, CORAL, True)
para(192, 289, "Find schemes and understand eligibility in your preferred language.", 305, 9, MUTED, 12)
box(209, 321, 112, 21, NAVY, radius=10)
text(221, 326, "Check Eligibility", 8, WHITE, True)
box(329, 321, 104, 21, WHITE, LINE, 10)
text(340, 326, "Explore Schemes", 8, NAVY, True)
for i, (title, desc, color) in enumerate([
    ("Eligibility", "Compare criteria", "#DDEAFF"), ("Explore", "Browse schemes", "#FCE3DC"),
    ("Documents", "Track documents", "#DDF1E8"), ("AI Assistant", "Ask questions", "#FFF0D8")]):
    feature(162+i*96, 365, 90, title, desc, color)
text(35, 519, "What the user sees", 16, NAVY, True)
para(35, 544, "A sidebar opens the main features. The home page offers eligibility checking, scheme discovery, document tracking and the AI assistant. Language selection is available for English, Telugu and Hindi.", W-70, 11, MUTED, 17)
box(35, 622, W-70, 82, "#EAF3F2", radius=10)
text(48, 633, "Current directory", 12, TEAL, True)
para(48, 653, "40 scheme names are seeded, with 20 each for Andhra Pradesh and Telangana. Records remain marked for verification until official details are reviewed.", W-96, 10, NAVY, 15)
c.showPage()

base(2, "Citizen workflow")
heading(85, "User experience", "Eligibility and results", "The finder collects basic details and returns scheme listings with an indication of what still needs verification.")
shift = 24
text(35, 161, "01  FINDER", 9, TEAL, True)
box(35, 177, 235, 253, "#7165D5", radius=12)
box(51, 189, 203, 228, WHITE, radius=10)
text(63, 200, "Find matching schemes", 13, NAVY, True)
text(63, 219, "Enter a few details to get started.", 8, MUTED)
for i, (label, val) in enumerate([("State", "Telangana"), ("Occupation", "Student"), ("Annual family income", ""), ("Age", "")]):
    y=237+i*35
    text(63, y, label, 8, NAVY, True)
    box(63, y+11, 177, 17, BG, LINE, 4)
    text(69, y+13, val, 8, MUTED)
box(63, 379, 177, 23, "#665ED0", radius=5)
text(77, 384, "Find matching schemes", 9, WHITE, True)
text(292, 161, "02  RESULTS", 9, TEAL, True)
box(292, 177, W-327, 253, BG, LINE, 12)
box(303, 189, W-349, 32, "#E2EBF8", radius=6)
text(312, 198, "Scheme finder - Telangana", 9, NAVY, True)
box(303, 229, W-349, 34, BLUE, radius=6)
para(312, 236, "Listings require verified criteria for eligibility.", W-370, 8, WHITE, 10)
for i, name in enumerate(["Mahalakshmi - Free Bus Travel", "Gruha Jyothi"]):
    y=271+i*70
    box(303, y, W-349, 62, WHITE, LINE, 6)
    text(311, y+7, name, 9, NAVY, True)
    text(311, y+22, "More information required", 8, "#A56513")
    text(311, y+38, "View details", 8, BLUE, True)
text(35, 454, "03  DIRECTORY", 9, TEAL, True)
box(35, 471, W-70, 133, BG, LINE, 11)
for i, (name, category) in enumerate([("NTR Bharosa Pension Scheme", "Pension"), ("Thalliki Vandanam", "Education")]):
    x=47+i*252
    box(x, 482, 240, 111, WHITE, LINE, 8)
    box(x+8, 490, 224, 32, "#E1EFF8", radius=5)
    text(x+15, 498, category, 9, BLUE, True)
    text(x+12, 529, name, 10, NAVY, True)
    text(x+12, 546, "Andhra Pradesh | Verification required", 8, MUTED)
    text(x+12, 567, "View details     Save", 8, BLUE, True)
para(35, 624, "Interface illustrations use existing scheme names. Results are indicative. Missing verified rules produce a request for more information, and government departments determine final eligibility.", W-70, 10, MUTED, 15)
shift = 0
c.showPage()

base(3, "Architecture and execution")
heading(85, "Implementation", "How the system works", "The interface and API work together to display records, evaluate available rules and optionally answer questions using retrieved context.")
shift = 24
text(35, 161, "APPLICATION DATA FLOW", 9, TEAL, True)
box(35, 179, W-70, 153, BG, LINE, 10)
for x, title, sub in [(46, "React / Vite", "Citizen interface"), (219, "FastAPI", "API and evaluation"), (392, "Database", "SQLite / PostgreSQL")]:
    box(x, 207, 155, 69, WHITE, LINE, 8)
    text(x+10, 218, title, 12, NAVY, True)
    text(x+10, 238, sub, 8, MUTED)
for a,b in [(201,219),(374,392)]:
    line(a, 242, b, 242, BLUE, 2)
text(48, 295, "Browser storage holds profiles, saved IDs and chat history.", 9, MUTED)
text(35, 352, "Technology", 15, NAVY, True)
for i, (label, detail) in enumerate([
    ("Frontend", "React, Vite, Tailwind CSS, i18next"),
    ("Backend", "FastAPI, Pydantic, SQLAlchemy option"),
    ("Data", "SQLite by default, PostgreSQL supported"),
    ("AI", "Optional LangChain, Chroma and LLM API")]):
    y=380+i*25
    text(35, y, label, 10, NAVY, True)
    text(135, y, detail, 10, MUTED)
    line(35, y+19, W-35, y+19)
text(35, 491, "Run locally on Windows", 15, NAVY, True)
box(35, 515, W-70, 106, NAVY, radius=9)
for i, command in enumerate(["python -m venv .venv", r".\.venv\Scripts\python.exe -m pip install -r requirements.txt", "npm.cmd ci --prefix frontend", "npm.cmd run build --prefix frontend", r".\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload"]):
    c.setFont("Courier", 8)
    c.setFillColor(col(WHITE))
    c.drawString(46, H-529-i*17-shift, command)
text(35, 635, "Open http://127.0.0.1:8000", 11, BLUE, True)
text(35, 665, "Prototype limitations", 13, NAVY, True)
para(35, 685, "Account services and the administrator web interface are not implemented. Live AI requires configuration. Scheme criteria and official application links still need review. PostgreSQL support was tested through SQLAlchemy with SQLite, not against a live PostgreSQL server.", W-70, 10, MUTED, 15)
shift = 0
c.showPage()
c.save()
print(OUT)
