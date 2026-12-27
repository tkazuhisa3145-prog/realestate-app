import { useEffect, useRef, useState } from 'react'
import { createProperty, toPropertyErrorMessage, updateProperty } from '../lib/properties'

const MAX_RENT = 99999999

// 物件の登録・編集フォーム。property を渡すと編集、渡さなければ新規登録になる
export default function PropertyFormDialog({ property, onSaved, onClose }) {
  const dialogRef = useRef(null)
  const [values, setValues] = useState({
    name: property?.name ?? '',
    rent: property?.rent ?? '',
    area: property?.area ?? '',
    layout: property?.layout ?? '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const action = property ? '更新' : '登録'

  // 表示と同時にモーダルとして開く
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const input = {
      name: values.name.trim(),
      rent: Number(values.rent),
      area: values.area.trim(),
      layout: values.layout.trim(),
    }
    // 空白だけの入力は required では防げないため、ここで確認する
    if (!input.name || !input.area || !input.layout) {
      setError('空白だけの項目があります。内容を入力してください。')
      return
    }
    setSubmitting(true)
    try {
      const saved = property
        ? await updateProperty(property.id, input)
        : await createProperty(input)
      onSaved(saved)
    } catch (error) {
      setError(toPropertyErrorMessage(error, action))
      setSubmitting(false)
    }
  }

  // Escキーで閉じる操作。保存中は閉じない
  function handleCancel(event) {
    event.preventDefault()
    if (!submitting) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="property-form-title"
      onCancel={handleCancel}
    >
      <h2 id="property-form-title">{property ? '物件を編集' : '物件を登録'}</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="name">物件名</label>
        <input id="name" name="name" required value={values.name} onChange={handleChange} />
        <label htmlFor="rent">家賃(円)</label>
        <input
          id="rent"
          name="rent"
          type="number"
          min="0"
          max={MAX_RENT}
          step="1"
          required
          value={values.rent}
          onChange={handleChange}
        />
        <label htmlFor="area">エリア名</label>
        <input id="area" name="area" required value={values.area} onChange={handleChange} />
        <label htmlFor="layout">間取り</label>
        <input
          id="layout"
          name="layout"
          placeholder="例:1LDK"
          required
          value={values.layout}
          onChange={handleChange}
        />
        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="secondary" disabled={submitting} onClick={onClose}>
            キャンセル
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? `${action}中...` : `${action}する`}
          </button>
        </div>
      </form>
    </dialog>
  )
}
