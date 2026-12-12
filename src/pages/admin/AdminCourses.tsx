import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { courseLessons, courseStudents, useStore } from '../../lib/store'
import { money } from '../../lib/format'
import { Icon } from '../../components/Icon'

export function AdminCourses() {
  const { t, L, lang } = useI18n()
  const { db, createCourse, deleteCourse, saveCourse } = useStore()
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>{t('admin.courses.title')}</h1>
          <p className="hint">{t('admin.courses.sub')}</p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => createCourse()}>
          <Icon name="plus" size={14} /> {t('admin.courses.new')}
        </button>
      </div>

      {db.courses.length === 0 ? (
        <div className="empty">{t('admin.courses.empty')}</div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th>{t('admin.revenue.course')}</th>
                <th>{t('admin.editor.category')}</th>
                <th>{t('admin.courses.lessons')}</th>
                <th>{t('admin.courses.students')}</th>
                <th>{t('admin.editor.price')}</th>
                <th>{t('admin.revenue.status')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {db.courses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <span
                        style={{
                          width: 34,
                          height: 34,
                          flex: '0 0 34px',
                          borderRadius: 2,
                          background: course.accent,
                          color: '#fff',
                          display: 'grid',
                          placeItems: 'center',
                          fontFamily: 'var(--font-display)',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {course.glyph}
                      </span>
                      <div>
                        <Link to={`/admin/courses/${course.id}`} style={{ fontWeight: 500 }}>
                          {L(course.title)}
                        </Link>
                        <span className="hint" style={{ display: 'block' }} dir="ltr">
                          /{course.slug}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>{L(db.categories.find((c) => c.id === course.categoryId)?.name ?? { ar: '', en: '' })}</td>
                  <td className="tnum">{courseLessons(db, course.id).length}</td>
                  <td className="tnum">{courseStudents(db, course.id)}</td>
                  <td className="tnum">{money(course.price, lang)}</td>
                  <td>
                    <button
                      type="button"
                      className={`badge ${course.published ? 'ok' : 'warn'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => saveCourse({ ...course, published: !course.published })}
                    >
                      {course.published ? t('admin.courses.published') : t('admin.courses.draft')}
                    </button>
                  </td>
                  <td>
                    <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                      <Link to={`/admin/courses/${course.id}`} className="btn btn-ghost btn-sm">
                        {t('admin.courses.edit')}
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setPendingDelete(course.id)}
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pendingDelete && (
        <div className="modal-backdrop" onClick={() => setPendingDelete(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <b>{t('admin.courses.delete')}</b>
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => setPendingDelete(null)}>
                {t('common.close')}
              </button>
            </div>
            <div className="modal-body">
              <p>
                {L(db.courses.find((c) => c.id === pendingDelete)?.title ?? { ar: '', en: '' })}
              </p>
              <p className="hint">
                {lang === 'ar'
                  ? 'الحذف بيشيل الكورس ودروسه من القايمة. الاشتراكات القديمة بتفضل في السجل.'
                  : 'Deleting removes the course and its lessons from the catalogue. Past enrolments stay in the log.'}
              </p>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPendingDelete(null)}>
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'var(--warm)', borderColor: 'var(--warm)' }}
                onClick={() => {
                  deleteCourse(pendingDelete)
                  setPendingDelete(null)
                }}
              >
                {t('admin.courses.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
