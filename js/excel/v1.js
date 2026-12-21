/* 사내 서비스 공통 엑셀 다운로드 v1 — 서버측 tw_excel.py(openpyxl)와 같은 스타일(연한 헤더)
 *
 * 필요: xlsx-js-style@1.2.0 (전역 XLSX) 를 먼저 로드
 *   <script src="https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js"></script>
 *   <script src="https://yklovett.github.io/common/js/excel/v1.js"></script>
 *
 * 사용
 *   TwExcel.download('목록_20261126.xlsx', '목록', ['이름', '수량', '비고'], [['가', 1200, '메모'], ...]);
 *   // 시트 여러 개: TwExcel.downloadSheets('usage.xlsx', [{name:'개인별', headers:[...], rows:[[...]]}, ...]);
 *   // 확장자 .xlsx 가 없으면 붙인다. rows 는 배열의 배열(값 타입: 숫자는 number 로 넘길 것).
 *   // 하이퍼링크 칸: 값 자리에 { text: '보일 글자', link: 'https://...' } (link 가 비면 글자만, 파란 밑줄)
 *   // 두 줄 머리글: 시트에 groups(머리글과 같은 길이, 열마다 위 줄 묶음 이름) — 같은 이름이 이어지면 가로로 합치고,
 *   //   빈 값('' 또는 null)인 열은 머리글이 두 줄을 세로로 차지한다(화면 표의 rowspan·colspan 과 같은 모양)
 *   //   TwExcel.downloadSheets('a.xlsx', [{name:'장비별', headers:['장비','KEV','Critical'], groups:['','패치로 해소','패치로 해소'], rows}])
 *   //   TwExcel.download(파일명, 시트명, headers, rows, groups) 도 같다
 *
 * 스타일: 헤더 맑은 고딕 10 굵게 #1D4ED8 / 배경 #EEF4FF / 아래 medium #2F6FED, 전체 thin #D0D5DD,
 *   숫자 오른쪽 #,##0, 글자 가운데, 비고·메모·설명 열 왼쪽+줄바꿈, 상태 글자색, 자동필터.
 *   열 너비: 글자당 전각 1.8·그 외 1.1, 머리글 *1.1+3, max(최대+2, 6), 100 초과는 100 고정+줄바꿈.
 *   줄바꿈 없음(2026-12-15): 시트에 noWrap: true 면 100 상한 없이 늘 한 줄(목록이 긴 열을 한 줄로 봐야 하는 화면)
 *   칸 안 줄바꿈(2026-12-21): 값에 '\n' 이 있으면 noWrap 과 상관없이 그 칸만 줄 바꿈 서식(여러 값을 한 칸에 줄마다 — 열 너비는 가장 긴 줄 기준)
 *     TwExcel.downloadSheets('a.xlsx', [{name, headers, rows, noWrap: true}]) / TwExcel.download(파일명, 시트명, headers, rows, groups, { noWrap: true })
 * 파일명(2026-12-15 전 서비스 통일): TwExcel.filename(화면이름, 조건...) → '{화면이름}[_{조건}]_{YYYYMMDD_HHMM}.xlsx'
 *   화면이름 = 메뉴에 보이는 한글 이름(공백은 지움), 조건 = 결과를 가르는 것만(기간은 '20261201-20261231'), 빈 값은 건너뜀
 *   시각 = 만든 때 KST. 파일명에 못 쓰는 글자(/\:*?"<>|)는 '-' 로. 개인 식별값(계정 ID 등)은 넣지 않는다
 *     TwExcel.download(TwExcel.filename('상용버전'), '상용 버전', headers, rows)   → 상용버전_20261215_1540.xlsx
 *     TwExcel.filename('커널취약점', 'CVE-2026-31431', '전체버전')                  → 커널취약점_CVE-2026-31431_전체버전_20261215_1540.xlsx
 *   기간 조각: TwExcel.period('2026-12-01', '2026-12-31') → '20261201-20261231' (둘 다 비면 '' → 건너뜀)
 *   양식 파일처럼 시각이 없어야 하면 TwExcel.filename('상용장비_업로드양식', { stamp: false })
 * 한계: xlsx-js-style 1.2.0 은 틀 고정(freeze panes)을 지원하지 않아 헤더 고정은 적용하지 않는다.
 */
(function (global) {
  'use strict';
  var FONT = '맑은 고딕';
  var LINE = { style: 'thin', color: { rgb: 'D0D5DD' } };
  var MEMO_WORDS = ['비고', '메모', '설명', '내용', '메시지', 'message', 'remark', 'note'];
  var STATUS_NAMES = ['상태', '결과', '적용여부'];
  var STATUS_COLOR = { '성공': '067647', '완료': '067647', '정상': '067647', '적용완료': '067647',
    '실패': 'D92D20', '오류': 'D92D20', '진행중': 'B54708', '대기': 'B54708' };

  function textWidth(s) {
    var max = 0;
    String(s == null ? '' : s).split('\n').forEach(function (line) {
      var w = 0;
      for (var i = 0; i < line.length; i++) w += line.charCodeAt(i) > 0x2E80 ? 1.8 : 1.1;
      if (w > max) max = w;
    });
    return max;
  }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function isLink(v) { return v != null && typeof v === 'object' && !(v instanceof Date) && 'text' in v; }
  function numFmt(v) { return Number.isInteger(v) ? '#,##0' : '#,##0.####'; }
  function shown(v) {
    if (v instanceof Date) return v.getHours() || v.getMinutes() ? 'yyyy-mm-dd hh:mm' : 'yyyy-mm-dd';
    if (isNum(v)) return v.toLocaleString('en-US', { maximumFractionDigits: 4 });
    return v == null ? '' : String(v);
  }

  function buildSheet(headers, rows, groups, noWrap) {
    var X = global.XLSX;
    var two = Array.isArray(groups) && groups.some(function (g) { return g; });
    var hdr = two ? 2 : 1;   // 머리글 줄 수
    var links = rows;   // 링크 칸 원본({text, link}) — 아래에서 rows 는 보일 글자로 바꾼다
    rows = rows.map(function (row) {
      return row.map(function (v) { return isLink(v) ? (v.text == null ? '' : String(v.text)) : v; });
    });
    var top = two ? headers.map(function (h, i) { return groups[i] || h; }) : null;
    var ws = X.utils.aoa_to_sheet((two ? [top, headers.map(function (h, i) { return groups[i] ? h : ''; })] : [headers]).concat(rows), { cellDates: true });
    if (two) {
      var merges = [];
      for (var i = 0; i < headers.length; i++) {
        if (!groups[i]) { merges.push({ s: { r: 0, c: i }, e: { r: 1, c: i } }); continue; }
        var j = i;
        while (j + 1 < headers.length && groups[j + 1] === groups[i]) j++;
        if (j > i) merges.push({ s: { r: 0, c: i }, e: { r: 0, c: j } });
        i = j;
      }
      ws['!merges'] = merges;
    }
    var memo = {}, status = {}, widths = [];
    headers.forEach(function (h, i) {
      var low = String(h).toLowerCase();
      memo[i] = MEMO_WORDS.some(function (w) { return low.indexOf(w) >= 0; });
      status[i] = STATUS_NAMES.indexOf(String(h)) >= 0;
      widths[i] = textWidth(h) * 1.1 + 3;
    });
    rows.forEach(function (row) {
      headers.forEach(function (_, c) {
        var v = row[c], w;
        if (v instanceof Date) w = shown(v).length;
        else w = textWidth(shown(v));
        if (w > widths[c]) widths[c] = w;
      });
    });
    var wrapCol = {};
    ws['!cols'] = widths.map(function (w, c) {
      var wch = Math.max(w + 2, 6);
      if (wch > 100 && !noWrap) { wch = 100; wrapCol[c] = true; }
      return { wch: wch };
    });
    ws['!rows'] = two ? [{ hpt: 22 }, { hpt: 22 }] : [{ hpt: 24 }];
    var range = X.utils.decode_range(ws['!ref']);
    for (var r = range.s.r; r <= range.e.r; r++) {
      for (var c = range.s.c; c <= range.e.c; c++) {
        var addr = X.utils.encode_cell({ r: r, c: c });
        var cell = ws[addr];
        if (!cell) { cell = ws[addr] = { t: 's', v: '' }; }
        if (r < hdr) {
          // 세로로 합친 열은 위 칸이 두 줄을 차지하므로 굵은 아랫선을 위 칸에도 준다
          var last = r === hdr - 1 || (two && !groups[c]);
          cell.s = {
            font: { name: FONT, sz: 10, bold: true, color: { rgb: '1D4ED8' } },
            fill: { patternType: 'solid', fgColor: { rgb: 'EEF4FF' } },
            alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
            border: { top: LINE, left: LINE, right: LINE, bottom: last ? { style: 'medium', color: { rgb: '2F6FED' } } : LINE }
          };
          continue;
        }
        var v = rows[r - hdr][c];
        var s = {
          font: { name: FONT, sz: 10, color: { rgb: '111827' } },
          border: { top: LINE, bottom: LINE, left: LINE, right: LINE },
          alignment: { vertical: 'center' }
        };
        if (isNum(v)) {
          s.alignment.horizontal = 'right';
          cell.z = numFmt(v);
        } else if (v instanceof Date) {
          s.alignment.horizontal = 'center';
          cell.z = shown(v);
        } else {
          var left = memo[c];
          s.alignment.horizontal = left ? 'left' : 'center';
          // 칸 안 줄바꿈(\n)은 noWrap 시트여도 줄 바꿈 서식을 켠다(꺼져 있으면 엑셀이 한 줄로 붙여 보임)
          if (left || wrapCol[c] || (typeof v === 'string' && v.indexOf('\n') >= 0)) s.alignment.wrapText = true;
          if (status[c] && STATUS_COLOR[v]) s.font = { name: FONT, sz: 10, bold: true, color: { rgb: STATUS_COLOR[v] } };
        }
        if (wrapCol[c]) s.alignment.wrapText = true;
        var raw = links[r - hdr][c];
        if (isLink(raw) && raw.link) {
          cell.l = { Target: String(raw.link) };
          s.font = { name: FONT, sz: 10, color: { rgb: '0563C1' }, underline: true };
        }
        cell.s = s;
      }
    }
    if (rows.length) ws['!autofilter'] = { ref: 'A' + hdr + ':' + X.utils.encode_col(headers.length - 1) + (rows.length + hdr) };
    return ws;
  }

  function downloadSheets(filename, sheets) {
    if (!global.XLSX) throw new Error('xlsx-js-style 이 로드되지 않았습니다');
    var wb = global.XLSX.utils.book_new();
    sheets.forEach(function (sh) {
      global.XLSX.utils.book_append_sheet(wb, buildSheet(sh.headers, sh.rows, sh.groups, !!sh.noWrap), String(sh.name).slice(0, 31));
    });
    if (!/\.xlsx$/i.test(filename)) filename += '.xlsx';
    global.XLSX.writeFile(wb, filename);
  }

  function part(v) {
    return String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(/[\\/:*?"<>|]+/g, '-');
  }

  function filename() {
    var args = Array.prototype.slice.call(arguments), opts = {};
    if (args.length && args[args.length - 1] && typeof args[args.length - 1] === 'object') opts = args.pop();
    var parts = args.map(part).filter(function (x) { return x; });
    if (opts.stamp !== false) {
      var k = new Date(Date.now() + 9 * 3600 * 1000).toISOString();   // KST
      parts.push(k.slice(0, 4) + k.slice(5, 7) + k.slice(8, 10) + '_' + k.slice(11, 13) + k.slice(14, 16));
    }
    return parts.join('_') + '.xlsx';
  }

  function period(start, end) {
    var a = String(start || '').replace(/\D/g, ''), b = String(end || '').replace(/\D/g, '');
    return a || b ? a + '-' + b : '';
  }

  global.TwExcel = {
    filename: filename,
    period: period,
    download: function (filename, sheetName, headers, rows, groups, opts) {
      downloadSheets(filename, [{ name: sheetName, headers: headers, rows: rows, groups: groups, noWrap: !!(opts && opts.noWrap) }]);
    },
    downloadSheets: downloadSheets
  };
})(window);
