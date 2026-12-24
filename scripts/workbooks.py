"""Builds docs/test-cases.xlsx and docs/rtm.xlsx from docs/catalog.json and docs/results.json.
Needs openpyxl:  pip install openpyxl"""
import json
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

catalog, results = (json.load(open(f'docs/{n}.json')) for n in ('catalog', 'results'))
LABEL = {'passed': 'Passed', 'bug': 'Bug caught', 'failed': 'Failed', 'flaky': 'Flaky', 'todo': 'To write', 'missing': 'Not run'}
COLOUR = {'Passed': 'DFF1E7', 'Bug caught': 'FFF0B8', 'Failed': 'FBE0DF', 'Flaky': 'FBE0DF', 'To write': 'E9EBE8', 'Not run': 'E9EBE8', 'NO TEST': 'FBE0DF'}

def runs(target, test_id):
    return [t for t in results[target]['tests'] if t['id'] == test_id]

def status(target, test_id):
    found = {t['outcome'] for t in runs(target, test_id)}
    return LABEL[next((o for o in ('failed', 'flaky', 'bug', 'todo', 'passed') if o in found), 'missing')]

def write(path, sheets):
    book = Workbook(); book.remove(book.active)
    for name, header, rows, widths in sheets:
        sheet = book.create_sheet(name)
        sheet.append(header)
        for row in rows: sheet.append(row)
        line = Side(style='thin', color='D9DCD7')
        for row in sheet.iter_rows():
            for cell in row:
                cell.alignment = Alignment(wrap_text=True, vertical='top')
                cell.border = Border(bottom=line)
                cell.font = Font(name='Calibri', size=11)
                if cell.value in COLOUR: cell.fill = PatternFill('solid', fgColor=COLOUR[cell.value])
        for cell in sheet[1]:
            cell.font = Font(name='Calibri', size=11, bold=True, color='FFFFFF')
            cell.fill = PatternFill('solid', fgColor='14181F')
        for i, width in enumerate(widths, 1): sheet.column_dimensions[get_column_letter(i)].width = width
        sheet.freeze_panes, sheet.auto_filter.ref = 'B2', sheet.dimensions
        sheet.page_setup.orientation, sheet.page_setup.fitToWidth, sheet.page_setup.fitToHeight = 'landscape', 1, 0
        sheet.sheet_properties.pageSetUpPr.fitToPage = True
        sheet.print_title_rows = '1:1'
    book.save(path); print(path)

def where(test_id):
    found = runs('new', test_id)
    return (found[0]['file'], found[0]['title']) if found else ('', '')

cases = []
for test_id, req, kind, priority, pre, steps, data, expected, *defect in catalog['tests']:
    file, title = where(test_id)
    numbered = '\n'.join(f'{i}. {s.strip()}' for i, s in enumerate(steps.split(';'), 1))
    cases.append([test_id, title.replace(test_id, '').strip(), req, kind, priority, pre, numbered, data, expected, file, status('old', test_id), status('new', test_id)])
write('docs/test-cases.xlsx', [('Test cases',
    ['ID', 'Title', 'Requirement', 'Type', 'Priority', 'Preconditions', 'Steps', 'Test data', 'Expected result', 'Spec file', 'TREK 4.3.2', 'TREK 4.3.3'],
    cases, [9, 34, 13, 18, 10, 26, 40, 24, 36, 32, 13, 13])])

rtm = []
for req, area, text in catalog['requirements']:
    tests = [t for t in catalog['tests'] if t[1] == req]
    for t in tests:
        file, title = where(t[0])
        rtm.append([req, area, text, t[0], title.replace(t[0], '').strip(), file, status('old', t[0]), status('new', t[0]), t[8] if len(t) > 8 else ''])
    if not tests: rtm.append([req, area, text, 'NO TEST', '', '', '', '', ''])
write('docs/rtm.xlsx', [
    ('RTM', ['Requirement', 'Area', 'Description', 'Test case', 'Test title', 'Spec file', 'TREK 4.3.2', 'TREK 4.3.3', 'Defect'], rtm, [13, 14, 46, 11, 42, 34, 13, 13, 10]),
    ('Defects', ['ID', 'Title', 'Severity', 'Priority', 'Upstream report', 'In 4.3.2', 'In 4.3.3'], [[d[0], d[1], d[2], d[3], d[4] or 'Found by us', d[5], d[6]] for d in catalog['defects']], [9, 44, 11, 11, 46, 40, 40])])
