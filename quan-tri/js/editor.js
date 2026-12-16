/* VIETTECH ADMIN – trình soạn thảo trực quan (WYSIWYG, Jodit) + làm sạch HTML (DOMPurify). */
(function (Q) {
  'use strict';
  const VI = {
    'Type something': 'Nhập nội dung…', Bold: 'In đậm', Italic: 'In nghiêng', Underline: 'Gạch chân', 'Strike through': 'Gạch ngang',
    Undo: 'Hoàn tác', Redo: 'Làm lại', 'Insert Unordered List': 'Danh sách dấu chấm', 'Insert Ordered List': 'Danh sách đánh số',
    'Align Center': 'Căn giữa', 'Align Justify': 'Căn đều', 'Align Left': 'Căn trái', 'Align Right': 'Căn phải', Align: 'Căn lề',
    'Insert Horizontal Line': 'Kẻ đường ngang', 'Insert Image': 'Chèn ảnh', 'Insert youtube/vimeo video': 'Chèn video YouTube', 'Insert link': 'Chèn liên kết',
    'Insert table': 'Chèn bảng', 'Insert format block': 'Kiểu đoạn', Normal: 'Đoạn văn', 'Heading 1': 'Tiêu đề 1', 'Heading 2': 'Tiêu đề H2', 'Heading 3': 'Tiêu đề H3', 'Heading 4': 'Tiêu đề H4', Quote: 'Trích dẫn', Code: 'Mã',
    'Decrease Indent': 'Giảm thụt lề', 'Increase Indent': 'Tăng thụt lề', 'Change mode': 'Chế độ HTML', 'Clear Formatting': 'Xoá định dạng', 'Open in fullsize': 'Toàn màn hình', Preview: 'Xem trước',
    Src: 'Đường dẫn', Title: 'Tiêu đề', Alternative: 'ALT (mô tả ảnh)', 'Alternative text': 'ALT (mô tả ảnh)', Caption: 'Chú thích', Link: 'Liên kết', 'Open link in new tab': 'Mở trong tab mới', 'Open in new tab': 'Mở trong tab mới',
    Image: 'Ảnh', 'Image properties': 'Thuộc tính ảnh', Cancel: 'Huỷ', Ok: 'Đồng ý', Apply: 'Áp dụng', Delete: 'Xoá', Edit: 'Sửa', Unlink: 'Bỏ liên kết', Insert: 'Chèn', Update: 'Cập nhật',
    Width: 'Rộng', Height: 'Cao', 'Keep Aspect Ratio': 'Giữ tỉ lệ', Advanced: 'Nâng cao', Size: 'Kích thước', URL: 'Đường dẫn', Text: 'Chữ hiển thị', 'No follow': 'Không theo dõi (nofollow)',
    'Your code is similar to HTML. Keep as HTML?': 'Nội dung dán vào có định dạng HTML. Giữ định dạng?', 'Paste as HTML': 'Dán kèm định dạng', Keep: 'Giữ nguyên', Clean: 'Làm sạch', 'Insert as Text': 'Chỉ dán chữ', 'Insert only Text': 'Chỉ dán chữ',
    'Word Paste Detected': 'Phát hiện nội dung dán từ Word', 'The pasted content is coming from a Microsoft Word/Excel document. Do you want to keep the format or clean it up?': 'Nội dung dán từ Word/Excel. Giữ định dạng hay làm sạch?',
    'Insert column before': 'Chèn cột bên trái', 'Insert column after': 'Chèn cột bên phải', 'Insert row above': 'Chèn hàng phía trên', 'Insert row below': 'Chèn hàng phía dưới',
    'Delete table': 'Xoá bảng', 'Delete row': 'Xoá hàng', 'Delete column': 'Xoá cột', 'Empty cell': 'Xoá nội dung ô', 'Merge': 'Gộp ô', 'Split': 'Tách ô', 'Split vertical': 'Tách dọc', 'Split horizontal': 'Tách ngang',
    Chars: 'Ký tự', Words: 'Từ', 'Fill color or set the text color': 'Màu chữ / màu nền', Background: 'Nền', 'Font size': 'Cỡ chữ', Right: 'Phải', Center: 'Giữa', Left: 'Trái', '--Not Set--': 'Không đặt', Normal_: 'Thường',
    'Select all': 'Chọn tất cả', 'Copy': 'Sao chép', 'Cut': 'Cắt', 'Paste': 'Dán', 'Find': 'Tìm', 'Replace': 'Thay thế',
  };

  // Làm sạch HTML: chặn script, sự kiện on*, link javascript:, iframe không phải YouTube.
  const YT = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i;
  if (window.DOMPurify) {
    DOMPurify.addHook('uponSanitizeElement', (node, data) => {
      if (data.tagName === 'iframe' && !YT.test(node.getAttribute('src') || '')) node.parentNode && node.parentNode.removeChild(node);
    });
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
      if (node.tagName === 'A' && node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener');
    });
  }
  Q.cleanHtml = (html) => {
    if (!window.DOMPurify) return String(html || '');
    return DOMPurify.sanitize(String(html || ''), {
      ADD_TAGS: ['iframe'], ADD_ATTR: ['allowfullscreen', 'frameborder', 'target', 'loading', 'allow'],
      FORBID_TAGS: ['style', 'form', 'input', 'button', 'select', 'textarea', 'svg', 'math', 'object', 'embed'], FORBID_ATTR: ['onerror', 'onload', 'onclick'],
      ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob):|\/|#|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
    }).replace(/\s(data-jodit[\w-]*)="[^"]*"/g, '');
  };

  // Markdown đơn giản (định dạng bài viết cũ) -> HTML, giống hệt cách website đang hiển thị.
  Q.mdToHtml = (t) => {
    const inl = (x) => Q.esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    return String(t || '').trim().split(/\n\s*\n/).map((block) => {
      const lines = block.trim().split('\n');
      if (!lines[0]) return '';
      if (lines[0].startsWith('## ')) return `<h2>${Q.esc(lines[0].slice(3).trim())}</h2>` + (lines.length > 1 ? `<p>${inl(lines.slice(1).join(' '))}</p>` : '');
      if (lines[0].startsWith('### ')) return `<h3>${Q.esc(lines[0].slice(4).trim())}</h3>`;
      if (lines.every((l) => /^\s*[-*] /.test(l))) return '<ul>' + lines.map((l) => `<li>${inl(l.trim().slice(2))}</li>`).join('') + '</ul>';
      return `<p>${inl(lines.join(' '))}</p>`;
    }).join('\n');
  };

  // Tạo trình soạn thảo. Trả về {get(), set(), changed(), destroy()}
  Q.wysiwyg = (container, html, opt = {}) => {
    const ta = document.createElement('textarea');
    container.appendChild(ta);
    let lastImg = null;
    const insertImgs = (ed, urls) => {
      urls.forEach((u) => ed.s.insertHTML(`<img src="${Q.esc(Q.src(u))}" alt="${Q.esc((typeof opt.alt === 'function' ? opt.alt() : opt.alt) || '')}" loading="lazy" style="max-width:100%;height:auto">`));
    };
    const btnPC = {
      name: 'imgpc', tooltip: 'Chèn ảnh từ máy tính (tự chuyển WebP)', icon: 'image',
      exec: (ed) => {
        const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.multiple = true;
        fi.onchange = async () => {
          const urls = [];
          for (const f of fi.files) { try { urls.push((await Q.processImage(f, { folder: opt.folder || 'noi-dung' })).url); } catch (e) { Q.toast('Không xử lý được ảnh', e.message, 'err'); } }
          ed.s.focus(); insertImgs(ed, urls);
        };
        fi.click();
      },
    };
    const btnLib = { name: 'imglib', tooltip: 'Chèn ảnh từ thư viện', icon: 'folder', exec: async (ed) => { const urls = await Q.pickImage({ multi: true, folder: opt.folder }); if (urls) { ed.s.focus(); insertImgs(ed, urls); } } };
    const btnCap = {
      name: 'imgcap', tooltip: 'Thêm/sửa chú thích cho ảnh đang chọn', text: 'Chú thích',
      exec: async (ed) => {
        const img = lastImg && ed.editor.contains(lastImg) ? lastImg : null;
        if (!img) { Q.toast('Chưa chọn ảnh', 'Bấm vào một ảnh trong nội dung rồi bấm “Chú thích”.', 'warn'); return; }
        const fig = img.closest('figure');
        const cur = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : '';
        const t = await Q.prompt('Chú thích ảnh', 'Dòng chú thích hiển thị dưới ảnh', cur, 'Để trống để bỏ chú thích. ALT của ảnh sửa bằng cách nhấp đúp vào ảnh.');
        if (t === null) return;
        if (fig) { let fc = fig.querySelector('figcaption'); if (!t) { if (fc) fc.remove(); } else { if (!fc) { fc = document.createElement('figcaption'); fig.appendChild(fc); } fc.textContent = t; } }
        else if (t) {
          const f = ed.createInside.element('figure');
          const block = img.closest('p');
          if (block && block.textContent.trim() === '' && block.querySelectorAll('img').length === 1) block.replaceWith(f); else img.replaceWith(f);
          f.appendChild(img); const fc = ed.createInside.element('figcaption'); fc.textContent = t; f.appendChild(fc);
          if (!img.getAttribute('alt')) img.setAttribute('alt', t);
        }
        ed.synchronizeValues();
      },
    };
    const ed = Jodit.make(ta, {
      language: 'vi', i18n: { vi: VI }, height: opt.height || 460, minHeight: 240,
      toolbarAdaptive: false, toolbarSticky: true, toolbarStickyOffset: 60, showXPathInStatusbar: false, showCharsCounter: true, showWordsCounter: true,
      placeholder: opt.placeholder || 'Nhập nội dung…', askBeforePasteFromWord: true, askBeforePasteHTML: false, defaultActionOnPaste: 'insert_clear_html',
      beautifyHTML: false, sourceEditor: 'area',
      disablePlugins: ['speech-recognize', 'ai-assistant', 'file', 'print', 'about', 'iframe', 'powered-by-jodit', 'spellcheck'],
      uploader: { insertImageAsBase64URI: true },
      link: { noFollowCheckbox: true, openInNewTabCheckbox: true },
      image: { editSrc: true, editTitle: true, editAlt: true, editSize: true, editLink: true, editMargins: false, editClass: false, editStyle: false, editId: false, editAlign: true, showPreview: true, useImageEditor: false },
      controls: { paragraph: { list: { p: 'Normal', h2: 'Heading 2', h3: 'Heading 3', h4: 'Heading 4', blockquote: 'Quote' } } },
      buttons: ['undo', 'redo', '|', 'paragraph', 'bold', 'italic', 'underline', 'strikethrough', '|', 'ul', 'ol', 'align', 'outdent', 'indent', '|', 'link', 'table', btnPC, btnLib, btnCap, 'video', 'hr', '|', 'eraser', 'source', 'preview', 'fullsize'],
      cleanHTML: { denyTags: 'script,style', fillEmptyParagraph: false },
      style: { fontFamily: '"Be Vietnam Pro",system-ui,sans-serif' },
    });
    ed.events.on('click', (e) => { if (e && e.target && e.target.tagName === 'IMG') lastImg = e.target; });
    // ảnh dán trực tiếp (base64) -> chuyển thành tệp WebP chờ tải lên
    const fixData = Q.debounce(async () => {
      const imgs = [...ed.editor.querySelectorAll('img[src^="data:image"]')];
      for (const im of imgs) {
        try {
          const blob = await (await fetch(im.src)).blob();
          const r = await Q.processImage(new File([blob], 'anh-dan.' + (blob.type.split('/')[1] || 'png'), { type: blob.type }), { folder: opt.folder || 'noi-dung' });
          im.src = r.obj;
        } catch (e) { im.remove(); }
      }
      if (imgs.length) ed.synchronizeValues();
    }, 300);
    ed.value = Q.reblob(Q.cleanHtml(html || ''));
    const initial = ed.value;
    setTimeout(() => ed.events.on('change', () => { fixData(); if (ed.value !== initial) opt.onChange && opt.onChange(); }), 0);
    return {
      ed,
      get: () => Q.cleanHtml(Q.unblob(ed.value)).trim(),
      set: (h) => { ed.value = Q.reblob(Q.cleanHtml(h || '')); },
      changed: () => ed.value !== initial,
      destroy: () => { try { ed.destruct(); } catch (e) { /* bỏ qua */ } },
    };
  };
})(window.QT);
