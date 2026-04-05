import zipfile, os, re, json

os.makedirs('assets/chars', exist_ok=True)

with zipfile.ZipFile('wisdom warfare.xlsx', 'r') as z:
    all_files = z.namelist()

    # Extract ALL media images first
    media_files = [f for f in all_files if 'xl/media/' in f]
    for mf in media_files:
        fname = os.path.basename(mf)
        out = f'assets/chars/{fname}'
        with z.open(mf) as src, open(out, 'wb') as dst:
            dst.write(src.read())
    print(f"Extracted {len(media_files)} media files")

    # BD = sheet2 -> drawing2
    sr = 'xl/worksheets/_rels/sheet2.xml.rels'
    rels_content = z.read(sr).decode('utf-8')
    drawing_match = re.search(r'Target="\.\./drawings/(drawing\d+\.xml)"', rels_content)
    if not drawing_match:
        print("No drawing for sheet2"); exit()
    
    drawing_file = drawing_match.group(1)
    drawing_rels_path = f'xl/drawings/_rels/{drawing_file}.rels'
    
    drawing_xml = z.read(f'xl/drawings/{drawing_file}').decode('utf-8', errors='replace')
    drawing_rels_xml = z.read(drawing_rels_path).decode('utf-8', errors='replace')
    
    # Build rId -> image file map
    rId_map = {}
    for m in re.finditer(r'Id="([^"]+)"[^>]+Target="([^"]+)"', drawing_rels_xml):
        rid, target = m.group(1), m.group(2)
        rId_map[rid] = os.path.basename(target)
    print(f"rId map entries: {len(rId_map)}")

    # Parse BOTH oneCellAnchor and twoCellAnchor
    results = []
    
    # oneCellAnchor: <xdr:from><xdr:col>C</xdr:col>...<xdr:row>R</xdr:row>
    for anchor_type in ['oneCellAnchor', 'twoCellAnchor']:
        pattern = rf'<xdr:{anchor_type}[^>]*>(.*?)</xdr:{anchor_type}>'
        anchors = re.findall(pattern, drawing_xml, re.DOTALL)
        print(f"{anchor_type}: {len(anchors)} anchors")
        
        for anchor in anchors:
            from_m = re.search(r'<xdr:from>.*?<xdr:col>(\d+)</xdr:col>.*?<xdr:row>(\d+)</xdr:row>', anchor, re.DOTALL)
            embed_m = re.search(r'r:embed="([^"]+)"', anchor)
            if from_m and embed_m:
                col = int(from_m.group(1))
                row = int(from_m.group(2))
                rid = embed_m.group(1)
                img = rId_map.get(rid, rid)
                results.append({'col': col, 'row': row + 1, 'rid': rid, 'img': img, 'type': anchor_type})

    print(f"\nTotal mapped images: {len(results)}")
    
    from collections import Counter
    col_dist = Counter(r['col'] for r in results)
    print("Column distribution (0-indexed):", sorted(col_dist.items()))
    
    # Column M = index 12
    col_m = sorted([r for r in results if r['col'] == 12], key=lambda x: x['row'])
    print(f"\nColumn M (index 12) - {len(col_m)} images:")
    for r in col_m[:40]:
        print(f"  Excel row {r['row']}: {r['img']}")
    
    # Also check col 11 (L=ORIGINAL) and col 13 (N=T-POSE)
    col_l = sorted([r for r in results if r['col'] == 11], key=lambda x: x['row'])
    print(f"\nColumn L (index 11) - {len(col_l)} images:")
    for r in col_l[:5]:
        print(f"  Excel row {r['row']}: {r['img']}")
    
    # Save full mapping
    with open('assets/chars/mapping.json', 'w') as f:
        json.dump(results, f, indent=2)
    print("\nSaved mapping.json")
    
    # Now build character -> image mapping
    # BD sheet: data starts at row 4, each character is one row
    # H1=row4, H2=row5, ..., T1=row27, etc.
    wb2 = __import__('openpyxl').load_workbook('wisdom warfare.xlsx', data_only=True)
    ws2 = wb2['BD']
    
    char_img_map = {}
    for row_data in ws2.iter_rows(min_row=4, values_only=True):
        char_id = row_data[0]  # col A
        if not char_id:
            continue
        char_img_map[str(char_id)] = None
    
    # Map by excel row number
    row_to_char = {}
    for i, row_data in enumerate(ws2.iter_rows(min_row=4, values_only=True)):
        char_id = row_data[0]
        if char_id:
            excel_row = i + 4  # actual excel 1-indexed row
            row_to_char[excel_row] = str(char_id)
    
    print("\nRow -> CharID sample:", list(row_to_char.items())[:10])
    
    # Match col M images to characters
    char_img_final = {}
    for img_info in col_m:
        excel_row = img_info['row']
        char_id = row_to_char.get(excel_row)
        if char_id:
            char_img_final[char_id] = img_info['img']
            print(f"  {char_id} (row {excel_row}) -> {img_info['img']}")
    
    print(f"\nMatched {len(char_img_final)} characters to images")
    
    with open('assets/chars/char_images.json', 'w') as f:
        json.dump(char_img_final, f, indent=2)
    print("Saved char_images.json")
