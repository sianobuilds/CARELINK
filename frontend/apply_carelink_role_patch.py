from pathlib import Path

root = Path.cwd()
if not (root / "src/app").exists():
    raise SystemExit("오류: frontend 폴더에서 실행하세요. src/app 폴더가 없습니다.")

# Replace login page with role-specific entry screen
login = root / "src/app/login/page.tsx"
login.parent.mkdir(parents=True, exist_ok=True)
login.write_text(Path(__file__).with_name("login_page.tsx").read_text(encoding="utf-8"), encoding="utf-8")

# Remove duplicate records property (exact duplicate object key)
workspace = root / "src/components/workspace.tsx"
if workspace.exists():
    lines = workspace.read_text(encoding="utf-8").splitlines(keepends=True)
    seen = False; out = []
    for line in lines:
        if line.lstrip().startswith("records:{title:"):
            if seen:
                continue
            seen = True
        out.append(line)
    workspace.write_text("".join(out), encoding="utf-8")

# Avoid rendering a Lucide component union as text in center navigation
carelink = root / "src/app/carelink/page.tsx"
if carelink.exists():
    s = carelink.read_text(encoding="utf-8")
    s = s.replace("<span>{label}</span>", "<span>{String(label)}</span>")
    carelink.write_text(s, encoding="utf-8")

print("CARELINK role login + duplicate-key + navigation type patch applied")
