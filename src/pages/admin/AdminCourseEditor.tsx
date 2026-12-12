import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { courseLessons, useStore } from '../../lib/store'
import { putFile } from '../../lib/media'
import { Icon } from '../../components/Icon'
import type { Course, Lesson, Level } from '../../lib/types'

const levels: Level[] = ['beginner', 'intermediate', 'advanced']

const emptyLesson = (courseId: string, order: number): Lesson => ({
  id: `lesson-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
  courseId,
  order,
  title: { ar: '', en: '' },
  type: 'video',
  src: '',
  durationMin: 10,
  free: false,
  summary: { ar: '', en: '' },
})

export function AdminCourseEditor() {
  const { courseId } = useParams()
  const { t, L } = useI18n()
  const { db, saveCourse, saveLesson, deleteLesson, moveLesson, notify } = useStore()

  const course = db.courses.find((c) => c.id === courseId)
  const [draft, setDraft] = useState<Course | null>(course ?? null)
  const [editing, setEditing] = useState<Lesson | null>(null)
  const [uploadName, setUploadName] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setDraft(course ?? null)
  }, [course?.id])

  const lessons = useMemo(() => (course ? courseLessons(db, course.id) : []), [db, course])

  if (!course || !draft) {
    return (
      <div>
        <div className="admin-head">
          <h1>{t('admin.editor.edit')}</h1>
        </div>
        <div className="empty">{t('course.notfound')}</div>
      </div>
    )
  }

  const setField = <K extends keyof Course>(key: K, value: Course[K]) =>
    setDraft({ ...draft, [key]: value })

  const save = () => {
    saveCourse(draft)
    notify(t('admin.editor.saved'))
  }

  const upload = async (file: File) => {
    setBusy(true)
    try {
      const stored = await putFile(file)
      setEditing((prev) => (prev ? { ...prev, src: stored.src } : prev))
      setUploadName(stored.name)
      notify(t('admin.editor.uploaded'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="admin-head">
        <div>
          <Link to="/admin/courses" className="micro micro-ink">
            ← {t('admin.nav.courses')}
          </Link>
          <h1 style={{ marginTop: 6 }}>{L(course.title)}</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <label className="switch">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(event) => setField('published', event.target.checked)}
            />
            <i /> {t('admin.editor.published')}
          </label>
          <button type="button" className="btn btn-sm" onClick={save}>
            {t('admin.editor.save')}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 16, alignItems: 'start' }}>
        <div className="card pad">
          <span className="micro">{t('admin.editor.basics')}</span>
          <div className="form-grid" style={{ marginTop: 14 }}>
            <div className="field">
              <label htmlFor="title-ar">{t('admin.editor.titleAr')}</label>
              <input
                id="title-ar"
                className="input"
                value={draft.title.ar}
                onChange={(event) => setField('title', { ...draft.title, ar: event.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="title-en">{t('admin.editor.titleEn')}</label>
              <input
                id="title-en"
                className="input"
                dir="ltr"
                value={draft.title.en}
                onChange={(event) => setField('title', { ...draft.title, en: event.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="sum-ar">{t('admin.editor.summaryAr')}</label>
              <textarea
                id="sum-ar"
                className="textarea"
                style={{ minHeight: 74 }}
                value={draft.summary.ar}
                onChange={(event) => setField('summary', { ...draft.summary, ar: event.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="sum-en">{t('admin.editor.summaryEn')}</label>
              <textarea
                id="sum-en"
                className="textarea"
                dir="ltr"
                style={{ minHeight: 74 }}
                value={draft.summary.en}
                onChange={(event) => setField('summary', { ...draft.summary, en: event.target.value })}
              />
            </div>
            <div className="field span2">
              <label htmlFor="desc-ar">{t('admin.editor.descAr')}</label>
              <textarea
                id="desc-ar"
                className="textarea"
                value={draft.description.ar}
                onChange={(event) => setField('description', { ...draft.description, ar: event.target.value })}
              />
            </div>
            <div className="field span2">
              <label htmlFor="desc-en">{t('admin.editor.descEn')}</label>
              <textarea
                id="desc-en"
                className="textarea"
                dir="ltr"
                value={draft.description.en}
                onChange={(event) => setField('description', { ...draft.description, en: event.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card pad">
            <span className="micro">{t('admin.editor.basics')}</span>
            <div className="stack" style={{ marginTop: 12, gap: 12 }}>
              <div className="field">
                <label htmlFor="category">{t('admin.editor.category')}</label>
                <select
                  id="category"
                  className="select"
                  value={draft.categoryId}
                  onChange={(event) => setField('categoryId', event.target.value)}
                >
                  {db.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {L(cat.name)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="level">{t('admin.editor.level')}</label>
                <select
                  id="level"
                  className="select"
                  value={draft.level}
                  onChange={(event) => setField('level', event.target.value as Level)}
                >
                  {levels.map((item) => (
                    <option key={item} value={item}>
                      {t(`level.${item}` as 'level.beginner')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="price">{t('admin.editor.price')}</label>
                  <input
                    id="price"
                    className="input"
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(event) => setField('price', Number(event.target.value))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="glyph">{t('admin.editor.glyph')}</label>
                  <input
                    id="glyph"
                    className="input"
                    maxLength={4}
                    value={draft.glyph}
                    onChange={(event) => setField('glyph', event.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="rating">{L({ ar: 'التقييم (من 5)', en: 'Rating (out of 5)' })}</label>
                  <input
                    id="rating"
                    className="input"
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={draft.rating}
                    onChange={(event) => setField('rating', Number(event.target.value))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="rating-count">{L({ ar: 'عدد التقييمات', en: 'Rating count' })}</label>
                  <input
                    id="rating-count"
                    className="input"
                    type="number"
                    min={0}
                    value={draft.ratingCount}
                    onChange={(event) => setField('ratingCount', Number(event.target.value))}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="cover">{L({ ar: 'صورة الغلاف', en: 'Cover image' })}</label>
                <input
                  id="cover"
                  className="input"
                  dir="ltr"
                  placeholder="media/covers/python-basics.jpg"
                  value={draft.cover}
                  onChange={(event) => setField('cover', event.target.value)}
                />
                <span className="hint">
                  {L({
                    ar: 'مسار الصورة جوه مجلد public، مثال: media/covers/python-basics.jpg',
                    en: 'Path inside public/, e.g. media/covers/python-basics.jpg',
                  })}
                </span>
              </div>
              <div className="field">
                <label htmlFor="accent">{t('admin.editor.accent')}</label>
                <div className="row">
                  <input
                    id="accent"
                    type="color"
                    value={draft.accent}
                    onChange={(event) => setField('accent', event.target.value)}
                    style={{ width: 44, height: 34, border: '1px solid var(--line)', background: 'transparent' }}
                  />
                  <span className="mono" style={{ fontSize: 12 }}>{draft.accent}</span>
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="ins-ar">{t('admin.editor.instructorAr')}</label>
                  <input
                    id="ins-ar"
                    className="input"
                    value={draft.instructor.ar}
                    onChange={(event) => setField('instructor', { ...draft.instructor, ar: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ins-en">{t('admin.editor.instructorEn')}</label>
                  <input
                    id="ins-en"
                    className="input"
                    dir="ltr"
                    value={draft.instructor.en}
                    onChange={(event) => setField('instructor', { ...draft.instructor, en: event.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card pad" style={{ background: 'var(--surface-2)' }}>
            <span className="micro">{t('admin.editor.published')}</span>
            <p style={{ marginTop: 8, fontSize: 13 }}>
              {draft.published
                ? L({ ar: 'الكورس ظاهر للطلاب في الكتالوج.', en: 'The course shows in the student catalogue.' })
                : L({ ar: 'الكورس مسودة، مش ظاهر لأي طالب.', en: 'Draft: no student can see it.' })}
            </p>
            <Link to={`/course/${course.slug}`} className="btn btn-ghost btn-sm" style={{ marginTop: 12 }}>
              {L({ ar: 'معاينة كطالب', en: 'Preview as a student' })}
            </Link>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
        <div className="row-between pad" style={{ paddingBottom: 10 }}>
          <span className="micro">
            {t('admin.editor.lessons')} · {lessons.length}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setUploadName('')
              setEditing(emptyLesson(course.id, lessons.length + 1))
            }}
          >
            <Icon name="plus" size={14} /> {t('admin.editor.addLesson')}
          </button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>{t('admin.editor.lessonTitleAr')}</th>
              <th>{t('admin.editor.type')}</th>
              <th>{t('admin.editor.duration')}</th>
              <th>{t('admin.editor.free')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lessons.map((lesson, index) => (
              <tr key={lesson.id}>
                <td className="tnum">{String(index + 1).padStart(2, '0')}</td>
                <td>{L(lesson.title)}</td>
                <td>
                  <span className="lesson-type">{lesson.type === 'video' ? 'VIDEO' : 'PDF'}</span>
                </td>
                <td className="tnum">{lesson.durationMin}′</td>
                <td>{lesson.free ? <span className="badge ok">free</span> : '—'}</td>
                <td>
                  <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-quiet btn-sm"
                      title={t('admin.editor.moveUp')}
                      onClick={() => moveLesson(lesson.id, -1)}
                    >
                      <Icon name="up" size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-quiet btn-sm"
                      title={t('admin.editor.moveDown')}
                      onClick={() => moveLesson(lesson.id, 1)}
                    >
                      <Icon name="down" size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setUploadName('')
                        setEditing(lesson)
                      }}
                    >
                      {t('admin.courses.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      title={t('admin.editor.deleteLesson')}
                      onClick={() => deleteLesson(lesson.id)}
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {lessons.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 26 }}>
                  {t('admin.courses.empty')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <b>{t('admin.editor.addLesson')}</b>
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditing(null)}>
                {t('common.close')}
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="l-ar">{t('admin.editor.lessonTitleAr')}</label>
                  <input
                    id="l-ar"
                    className="input"
                    value={editing.title.ar}
                    onChange={(event) =>
                      setEditing({ ...editing, title: { ...editing.title, ar: event.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="l-en">{t('admin.editor.lessonTitleEn')}</label>
                  <input
                    id="l-en"
                    className="input"
                    dir="ltr"
                    value={editing.title.en}
                    onChange={(event) =>
                      setEditing({ ...editing, title: { ...editing.title, en: event.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="l-type">{t('admin.editor.type')}</label>
                  <select
                    id="l-type"
                    className="select"
                    value={editing.type}
                    onChange={(event) => setEditing({ ...editing, type: event.target.value as Lesson['type'] })}
                  >
                    <option value="video">{t('admin.editor.video')}</option>
                    <option value="pdf">{t('admin.editor.pdf')}</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="l-dur">{t('admin.editor.duration')}</label>
                  <input
                    id="l-dur"
                    className="input"
                    type="number"
                    min={1}
                    value={editing.durationMin}
                    onChange={(event) => setEditing({ ...editing, durationMin: Number(event.target.value) })}
                  />
                </div>
                <div className="field span2">
                  <label htmlFor="l-src">{t('admin.editor.sourceUrl')}</label>
                  <input
                    id="l-src"
                    className="input"
                    dir="ltr"
                    placeholder="https://…"
                    value={editing.src}
                    onChange={(event) => setEditing({ ...editing, src: event.target.value })}
                  />
                  <div className="row-between wrap" style={{ marginTop: 4 }}>
                    <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
                      {busy ? t('common.loading') : t('admin.editor.upload')}
                      <input
                        type="file"
                        accept={editing.type === 'video' ? 'video/*' : 'application/pdf'}
                        style={{ display: 'none' }}
                        onChange={(event) => {
                          const file = event.target.files?.[0]
                          if (file) void upload(file)
                        }}
                      />
                    </label>
                    {uploadName && <span className="hint">{uploadName}</span>}
                  </div>
                </div>
                <div className="field span2">
                  <label htmlFor="l-sum">{L({ ar: 'وصف الدرس', en: 'Lesson description' })}</label>
                  <textarea
                    id="l-sum"
                    className="textarea"
                    style={{ minHeight: 74 }}
                    value={editing.summary.ar}
                    onChange={(event) =>
                      setEditing({
                        ...editing,
                        summary: { ar: event.target.value, en: event.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={editing.free}
                  onChange={(event) => setEditing({ ...editing, free: event.target.checked })}
                />
                <i /> {t('admin.editor.free')}
              </label>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (!editing.src && !uploadName) {
                    notify(L({ ar: 'ضيف رابط أو ارفع ملف للدرس.', en: 'Add a URL or upload a file.' }))
                    return
                  }
                  saveLesson(editing)
                  setEditing(null)
                }}
              >
                {t('admin.editor.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
