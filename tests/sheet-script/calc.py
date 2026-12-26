import json, os, re, subprocess, sys, pathlib, tempfile, openpyxl
# Reads what harness.js saved and keeps its own working files beside it, outside the repository folder.
# The folder is SHEET_CHECK_DIR if set, otherwise the system temp folder, the same as harness.js; a file path as the first argument overrides it.
work = pathlib.Path(os.environ.get("SHEET_CHECK_DIR") or tempfile.gettempdir())
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else work / "eco-market-sheet-check.json"
book, calc = work / "eco-market-sheet-check.xlsx", work / "eco-market-sheet-check-calc"
d = json.load(open(src))
wb = openpyxl.Workbook(); a = wb.active; a.title = "Applications"; dash = wb.create_sheet("Dashboard")
for r, row in enumerate(d["applications"], 1):
    for c, v in enumerate(row, 1):
        if isinstance(v, dict): v = v["date"]
        cell = a.cell(r, c, v)
        if isinstance(v, str): cell.data_type = "s"
for r, row in enumerate(d["dashboard"], 1):
    for c, v in enumerate(row, 1):
        if isinstance(v, str) and v.startswith("="):
            v = re.sub(r"'Applications'!([A-Z]+)2:\1(?![0-9])", r"Applications!\g<1>2:\g<1>500", v).replace(";", ",")
            dash.cell(r, c, v)
        else:
            cell = dash.cell(r, c, v)
            if isinstance(v, str): cell.data_type = "s"
wb.save(book)
calc.mkdir(exist_ok=True)
subprocess.run(["soffice", "--headless", "--calc", "--convert-to", "xlsx", "--outdir", str(calc), str(book)], check=True, capture_output=True)
res = openpyxl.load_workbook(calc / book.name, data_only=True)["Dashboard"]
got = {row[0]: (row[1], row[2]) for row in res.iter_rows(values_only=True) if row[0]}
bad = 0
for label, (ea, ep) in d["expected"].items():
    ga, gp = got.get(label, ("missing", "missing"))
    norm = lambda x: "" if x in (None, "") else x
    ok = norm(ga) == norm(ea) and norm(gp) == norm(ep)
    bad += not ok
    print(("ok   " if ok else "FAIL ") + f"{label:40} all {norm(ga)!s:>7}  approved {norm(gp)!s:>7}" + ("" if ok else f"   expected {ea} / {ep}"))
print("labels on dashboard not checked:", [k for k in got if k not in d["expected"] and got[k][0] not in (None, "", "All applications")])
print("FAILURES:", bad)
