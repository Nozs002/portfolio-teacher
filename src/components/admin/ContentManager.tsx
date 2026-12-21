import { useEffect, useState, type SubmitEvent } from 'react';
import type { Locale } from '../../lib/i18n';
import type { ContentKind, ExternalAssetInput, LocalizedContent, RevisionResult } from '../../lib/database/contracts';
import type { ContentDetail, ContentPage } from '../../lib/content/repository';
import { contentKinds, parseContentCommand } from '../../lib/content/validation';

const copy = {
  vi: {
    library: 'Kho nội dung', subtitle: 'Chuẩn bị nội dung cho các portfolio của bạn.', new: 'Tạo nội dung', all: 'Tất cả loại',
    kinds: { profile: 'Hồ sơ', project: 'Dự án', experience: 'Kinh nghiệm', achievement: 'Thành tích', result: 'Kết quả', sample: 'Sản phẩm mẫu' },
    draft: 'Bản Anh cần rà soát', reviewed: 'Bản Anh đã duyệt', empty: 'Chưa có nội dung trong danh sách này.',
    previous: 'Trước', next: 'Sau', total: 'nội dung', type: 'Loại nội dung', title: 'Tiêu đề', summary: 'Tóm tắt', body: 'Nội dung Markdown',
    english: 'Bản tiếng Anh có thể để trống khi lưu nháp. Nếu sửa bài cũ mà bỏ trống toàn bộ bản Anh, hệ thống giữ câu chữ Anh đã lưu để rà soát.',
    links: 'Đính kèm bằng liên kết', add: 'Thêm liên kết', remove: 'Bỏ liên kết', url: 'URL HTTPS', label: 'Tên liên kết', alt: 'Mô tả ảnh',
    save: 'Lưu nháp', review: 'Duyệt bản Anh đã lưu', reviewHint: 'Lưu thay đổi trước khi duyệt bản Anh. Lưu nháp không cập nhật trang công khai.',
    saved: 'Đã lưu bản nháp. Trang công khai chưa thay đổi.', approved: 'Đã duyệt bản Anh và tạo phiên bản mới. Chưa xuất bản.',
    invalid: 'Kiểm tra tiêu đề Việt–Anh, giới hạn nội dung và các link HTTPS. Ảnh cần mô tả ở cả hai ngôn ngữ.',
    failed: 'Không tải được dữ liệu. Bạn có thể thử lại; nội dung đang nhập vẫn được giữ.',
    conflict: 'Nội dung đã thay đổi ở phiên khác. Bản đang nhập được giữ; hãy kiểm tra lại phiên bản đã lưu.',
    auth: 'Phiên đăng nhập không còn hợp lệ hoặc không có quyền quản trị.', retry: 'Tải lại danh sách',
    confirm: 'Bạn có thay đổi chưa lưu. Bỏ các thay đổi này để mở nội dung khác?',
    uncertain: 'Chưa xác định yêu cầu đã lưu thành công hay chưa. Hãy kiểm tra danh sách/bản đã lưu trước khi gửi lại để tránh tạo trùng.',
    inspect: 'Kiểm tra bản đã lưu', allowRetry: 'Cho phép thử lại', retryConfirm: 'Bạn đã kiểm tra dữ liệu đã lưu? Gửi lại có thể tạo bản trùng nếu lần trước đã thành công.',
    savedReload: 'Yêu cầu đã thành công nhưng chưa tải lại được chi tiết. Bạn có thể kiểm tra lại bản đã lưu.', busy: 'Đang xử lý…',
  },
  en: {
    library: 'Content library', subtitle: 'Prepare content for your portfolios.', new: 'Create content', all: 'All types',
    kinds: { profile: 'Profile', project: 'Project', experience: 'Experience', achievement: 'Achievement', result: 'Result', sample: 'Sample work' },
    draft: 'English needs review', reviewed: 'English reviewed', empty: 'No content in this list yet.',
    previous: 'Previous', next: 'Next', total: 'items', type: 'Content type', title: 'Title', summary: 'Summary', body: 'Markdown content',
    english: 'English can be omitted in a draft. When editing an existing item, leaving English entirely empty retains the saved wording for review.',
    links: 'External attachments', add: 'Add link', remove: 'Remove link', url: 'HTTPS URL', label: 'Link label', alt: 'Image description',
    save: 'Save draft', review: 'Approve saved English', reviewHint: 'Save changes before approving English. Saving a draft does not update public pages.',
    saved: 'Draft saved. Public pages have not changed.', approved: 'English approved in a new revision. Not published yet.',
    invalid: 'Check Vietnamese/English titles, content limits and HTTPS links. Images require descriptions in both languages.',
    failed: 'Unable to load data. You can retry; your editor content is preserved.',
    conflict: 'Another session changed this item. Your editor content is preserved; inspect the saved revision.',
    auth: 'Your session is no longer valid or does not have administrator access.', retry: 'Reload list',
    confirm: 'You have unsaved changes. Discard them to open another item?',
    uncertain: 'The save result is unknown. Check the list/saved item before retrying to avoid creating duplicates.',
    inspect: 'Inspect saved version', allowRetry: 'Allow retry', retryConfirm: 'Have you checked the saved data? Retrying may create a duplicate if the previous request succeeded.',
    savedReload: 'The request succeeded, but details could not be reloaded. You can inspect the saved version.', busy: 'Working…',
  },
} as const;

const blank = (): LocalizedContent => ({ title: '', summary: '', body: '' });
type Editor = Omit<ContentDetail, 'id' | 'revision_id' | 'revision_number'> & { id: string | null; revision_id: string | null; revision_number: number };
const fresh = (kind: ContentKind = 'project'): Editor => ({ id: null, revision_id: null, revision_number: 0, kind, vi: blank(), en: blank(), en_reviewed: false, assets: [] });
class RequestError extends Error { constructor(public status: number) { super(String(status)); } }
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw new RequestError(response.status);
  return response.json() as Promise<T>;
}

export default function ContentManager({ locale, initialData, allowedKinds, heading }: { locale: Locale; initialData: ContentPage | null; allowedKinds?: readonly ContentKind[]; heading?: string }) {
  const t = copy[locale];
  const kinds = allowedKinds ?? contentKinds;
  const defaultKind = allowedKinds?.[0];
  const [data, setData] = useState(initialData);
  const [filter, setFilter] = useState<ContentKind | 'all'>(defaultKind ?? 'all');
  const [editor, setEditor] = useState<Editor>(() => fresh(defaultKind));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(initialData ? '' : t.failed);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const explain = (error: unknown) => error instanceof RequestError
    ? error.status === 409 ? t.conflict : [401, 403].includes(error.status) ? t.auth : [400, 413, 415, 422].includes(error.status) ? t.invalid : t.failed
    : t.failed;
  const reload = async (page = data?.page || 1, kind = filter) => {
    setBusy(true);
    try { setData(await request<ContentPage>(`/api/admin/content/?page=${page}&kind=${kind}`)); setFilter(kind); setNotice(uncertain ? t.uncertain : ''); }
    catch (error) { setNotice(explain(error)); }
    finally { setBusy(false); }
  };
  const open = async (id: string) => {
    if (dirty && !window.confirm(t.confirm)) return;
    setBusy(true);
    try {
      setEditor(await request<ContentDetail>(`/api/admin/content/?id=${id}`));
      setDirty(false); setUncertain(false); setNotice('');
    } catch (error) { setNotice(explain(error)); }
    finally { setBusy(false); }
  };
  const create = () => {
    if (dirty && !window.confirm(t.confirm)) return;
    setEditor(fresh(filter === 'all' ? defaultKind : filter)); setDirty(false); setUncertain(false); setNotice('');
  };
  const updateLocale = (lang: 'vi' | 'en', field: keyof LocalizedContent, value: string) => {
    setEditor((previous) => ({ ...previous, [lang]: { ...(previous[lang] || blank()), [field]: value }, en_reviewed: false }));
    setDirty(true);
  };
  const updateAsset = (index: number, field: keyof ExternalAssetInput, value: string) => {
    setEditor((previous) => ({ ...previous, assets: previous.assets.map((asset, i) => i === index ? { ...asset, [field]: value } as ExternalAssetInput : asset) }));
    setDirty(true);
  };
  const mutate = async (action: 'save' | 'review') => {
    if (busy || uncertain) return;
    const en = editor.en && Object.values(editor.en).some((value) => value.length > 0) ? editor.en : null;
    const payload = action === 'save'
      ? { action, item_id: editor.id, expected_revision_id: editor.revision_id, kind: editor.kind, vi: editor.vi, en, assets: editor.assets }
      : { action, item_id: editor.id, expected_revision_id: editor.revision_id };
    if (!parseContentCommand(payload)) { setNotice(t.invalid); return; }
    setBusy(true); setNotice('');
    let confirmed = false;
    try {
      const receipt = await request<RevisionResult>('/api/admin/content/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      confirmed = true;
      setEditor((previous) => ({ ...previous, id: receipt.item_id, revision_id: receipt.revision_id, revision_number: receipt.revision_number, en_reviewed: action === 'review' }));
      setDirty(false);
      setNotice(action === 'save' ? t.saved : t.approved);
      // A confirmed receipt advances the expected revision even if this read fails.
      setEditor(await request<ContentDetail>(`/api/admin/content/?id=${receipt.item_id}`));
      const savedKind = allowedKinds ? editor.kind : 'all';
      setData(await request<ContentPage>(`/api/admin/content/?page=1&kind=${savedKind}`));
      setFilter(savedKind);
    } catch (error) {
      if (confirmed) setNotice(t.savedReload);
      else if (!(error instanceof RequestError) || error.status >= 500) { setUncertain(true); setDirty(true); setNotice(t.uncertain); }
      else setNotice(explain(error));
    } finally { setBusy(false); }
  };
  const submit = (event: SubmitEvent<HTMLFormElement>) => { event.preventDefault(); void mutate('save'); };
  return <section className="content-manager" aria-labelledby="library-title">
    <div className="manager-heading"><div><h1 id="library-title">{heading ?? t.library}</h1><p>{t.subtitle}</p></div><button type="button" disabled={busy} onClick={create}>{t.new}</button></div>
    <div className="manager-notice" role="status" aria-live="polite">{notice || (busy ? t.busy : '')}</div>
    {uncertain && <div className="manager-recovery">
      <button type="button" disabled={busy} onClick={() => void reload(1, defaultKind ?? 'all')}>{t.retry}</button>
      <button type="button" disabled={busy} onClick={() => { if (window.confirm(t.retryConfirm)) { setUncertain(false); setNotice(''); } }}>{t.allowRetry}</button>
    </div>}
    <div className="manager-grid">
      <aside className="manager-list" aria-label={t.library}>
        <label htmlFor="content-filter">{t.type}</label>
        <select id="content-filter" value={filter} disabled={busy} onChange={(event) => void reload(1, event.target.value as ContentKind | 'all')}>
          {!allowedKinds && <option value="all">{t.all}</option>}{kinds.map((kind) => <option key={kind} value={kind}>{t.kinds[kind]}</option>)}
        </select>
        {data ? <>
          <p className="manager-count">{data.total} {t.total}</p>
          {!data.items.length && <p>{t.empty}</p>}
          <ul>{data.items.map((item) => <li key={item.id}>
            <button type="button" className="content-list-item" aria-current={editor.id === item.id ? 'true' : undefined} disabled={busy} onClick={() => void open(item.id)}>
              <span>{t.kinds[item.kind]}</span><strong>{locale === 'en' ? item.title_en || item.title_vi : item.title_vi}</strong>
              <small>{item.en_reviewed ? t.reviewed : t.draft}</small>
            </button>
          </li>)}</ul>
          <div className="manager-pagination">
            <button type="button" disabled={busy || data.page <= 1} onClick={() => void reload(data.page - 1)}>{t.previous}</button>
            <span>{data.page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span>
            <button type="button" disabled={busy || data.page * data.pageSize >= data.total} onClick={() => void reload(data.page + 1)}>{t.next}</button>
          </div>
        </> : <button type="button" disabled={busy} onClick={() => void reload(1)}>{t.retry}</button>}
      </aside>
      <form className="manager-editor" onSubmit={submit}>
        <fieldset disabled={busy}>
          <legend>{editor.id ? `${t.kinds[editor.kind]} · #${editor.revision_number}` : t.new}</legend>
          <label htmlFor="editor-kind">{t.type}</label>
          <select id="editor-kind" disabled={editor.id !== null} value={editor.kind} onChange={(event) => { setEditor((previous) => ({ ...previous, kind: event.target.value as ContentKind })); setDirty(true); }}>
            {kinds.map((kind) => <option key={kind} value={kind}>{t.kinds[kind]}</option>)}
          </select>
          <div className="manager-languages">
            {(['vi', 'en'] as const).map((lang) => <section key={lang} lang={lang} aria-labelledby={`editor-${lang}`}>
              <h2 id={`editor-${lang}`}>{lang === 'vi' ? 'Tiếng Việt' : 'English'}</h2>
              <label htmlFor={`title-${lang}`}>{t.title}</label>
              <input id={`title-${lang}`} value={editor[lang]?.title || ''} required={lang === 'vi'} maxLength={200} onChange={(event) => updateLocale(lang, 'title', event.target.value)} />
              <label htmlFor={`summary-${lang}`}>{t.summary}</label>
              <textarea id={`summary-${lang}`} rows={3} maxLength={2000} value={editor[lang]?.summary || ''} onChange={(event) => updateLocale(lang, 'summary', event.target.value)} />
              <label htmlFor={`body-${lang}`}>{t.body}</label>
              <textarea id={`body-${lang}`} rows={10} maxLength={50000} value={editor[lang]?.body || ''} onChange={(event) => updateLocale(lang, 'body', event.target.value)} />
            </section>)}
          </div>
          <p className="manager-help">{t.english}</p>
          <section className="manager-assets" aria-labelledby="assets-title">
            <h2 id="assets-title">{t.links} ({editor.assets.length}/20)</h2>
            {editor.assets.map((asset, index) => <fieldset className="manager-asset" key={index}>
              <legend>{index + 1}</legend>
              <label htmlFor={`asset-kind-${index}`}>{t.type}</label>
              <select id={`asset-kind-${index}`} value={asset.kind} onChange={(event) => updateAsset(index, 'kind', event.target.value)}>
                <option value="image">{locale === 'vi' ? 'Ảnh' : 'Image'}</option><option value="video">Video</option><option value="pdf">PDF</option><option value="product">{locale === 'vi' ? 'Sản phẩm' : 'Product'}</option>
              </select>
              <label htmlFor={`asset-url-${index}`}>{t.url}</label><input id={`asset-url-${index}`} type="url" inputMode="url" required maxLength={2048} placeholder="https://" value={asset.url} onChange={(event) => updateAsset(index, 'url', event.target.value)} />
              <div className="manager-asset-labels">{(['vi', 'en'] as const).map((lang) => <div key={lang}>
                <label htmlFor={`asset-label-${lang}-${index}`}>{t.label} · {lang.toUpperCase()}</label><input id={`asset-label-${lang}-${index}`} required maxLength={2048} value={asset[`label_${lang}`]} onChange={(event) => updateAsset(index, `label_${lang}`, event.target.value)} />
                <label htmlFor={`asset-alt-${lang}-${index}`}>{t.alt} · {lang.toUpperCase()}</label><input id={`asset-alt-${lang}-${index}`} required={asset.kind === 'image'} maxLength={2048} value={asset[`alt_${lang}`]} onChange={(event) => updateAsset(index, `alt_${lang}`, event.target.value)} />
              </div>)}</div>
              <button type="button" onClick={() => { setEditor((previous) => ({ ...previous, assets: previous.assets.filter((_, i) => i !== index) })); setDirty(true); }}>{t.remove}</button>
            </fieldset>)}
            <button type="button" disabled={editor.assets.length >= 20} onClick={() => { setEditor((previous) => ({ ...previous, assets: [...previous.assets, { kind: 'product', url: '', label_vi: '', label_en: '', alt_vi: '', alt_en: '' }] })); setDirty(true); }}>{t.add}</button>
          </section>
          <p className="manager-help">{t.reviewHint}</p>
          <div className="manager-actions">
            <button className="manager-primary" type="submit" disabled={uncertain}>{t.save}</button>
            <button type="button" disabled={dirty || uncertain || !editor.id || !editor.en?.title || editor.en_reviewed} onClick={() => void mutate('review')}>{t.review}</button>
            {editor.id && <button type="button" onClick={() => void open(editor.id!)}>{t.inspect}</button>}
          </div>
        </fieldset>
      </form>
    </div>
  </section>;
}
