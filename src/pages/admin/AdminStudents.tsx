import { useMemo, useState } from 'react'
import { useI18n } from '../../lib/i18n'
import { courseProgress, studentCourses, useStore } from '../../lib/store'
import { dateLabel, num } from '../../lib/format'
import { Icon } from '../../components/Icon'
import type { Student } from '../../lib/types'

export function AdminStudents() {
  const { t, L, lang } = useI18n()
  const { db } = useStore()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Student | null>(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return db.students
      .map((student) => {
        const courses = studentCourses(db, student.id)
        const percents = courses.map((course) => courseProgress(db, student.id, course.id).percent)
        const avg = percents.length ? Math.round(percents.reduce((a, b) => a + b, 0) / percents.length) : 0
        return { student, courses, avg }
      })
      .filter(({ student }) => {
        if (!q) return true
        return student.name.toLowerCase().includes(q) || student.email.toLowerCase().includes(q)
      })
      .sort((a, b) => b.courses.length - a.courses.length || b.avg - a.avg)
  }, [db, query])

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>{t('admin.students.title')}</h1>
          <p className="hint">{t('admin.students.sub')}</p>
        </div>
        <label className="search">
          <Icon name="search" size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('admin.students.search')}
            aria-label={t('admin.students.search')}
          />
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="empty">{t('admin.students.empty')}</div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th>{t('admin.students.name')}</th>
                <th>{t('admin.students.phone')}</th>
                <th>{t('admin.students.courses')}</th>
                <th>{t('admin.students.avg')}</th>
                <th>{t('admin.students.joined')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ student, courses, avg }) => (
                <tr key={student.id}>
                  <td>
                    <b style={{ fontWeight: 500 }}>{student.name}</b>
                    <span className="hint" style={{ display: 'block' }} dir="ltr">
                      {student.email}
                    </span>
                  </td>
                  <td className="tnum" dir="ltr">{student.phone || '—'}</td>
                  <td className="tnum">{num(courses.length)}</td>
                  <td style={{ minWidth: 150 }}>
                    <div className="row" style={{ gap: 8 }}>
                      <div className="bar" style={{ width: 84 }}>
                        <i style={{ width: `${avg}%` }} />
                      </div>
                      <span className="mono" style={{ fontSize: 12 }}>{avg}%</span>
                    </div>
                  </td>
                  <td className="tnum">{dateLabel(student.joinedAt, lang)}</td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(student)}>
                      {t('admin.students.open')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <b>{open.name}</b>
                <span className="hint" style={{ display: 'block' }} dir="ltr">
                  {open.email}
                </span>
              </div>
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOpen(null)}>
                {t('common.close')}
              </button>
            </div>
            <div className="modal-body">
              <span className="micro">{t('admin.students.detail')}</span>
              {studentCourses(db, open.id).length === 0 && <p className="hint">{t('my.empty')}</p>}
              <div className="stack" style={{ gap: 12 }}>
                {studentCourses(db, open.id).map((course) => {
                  const progress = courseProgress(db, open.id, course.id)
                  return (
                    <div key={course.id}>
                      <div className="row-between" style={{ marginBottom: 5 }}>
                        <span style={{ fontSize: 13 }}>{L(course.title)}</span>
                        <span className="mono" style={{ fontSize: 12 }}>
                          {progress.done}/{progress.total} · {progress.percent}%
                        </span>
                      </div>
                      <div className={`bar${progress.percent === 100 ? ' ok' : ''}`}>
                        <i style={{ width: `${progress.percent}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(null)}>
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
