import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useToast } from '../components/Toast'

export function useCrudList({ list, create, update, remove, dataKey, entityLabel }) {
  const { notify } = useToast()
  const { onDataChanged } = useOutletContext() || {}
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await list()
      setItems(res?.[dataKey] || [])
    } catch (err) {
      notify(err.message || `Failed to load ${entityLabel}.`, 'error')
    } finally {
      setLoading(false)
    }
  }, [list, dataKey, entityLabel, notify])

  useEffect(() => {
    load()
  }, [load])

  const save = useCallback(
    async (editingId, payload) => {
      if (editingId) {
        await update(editingId, payload)
        notify(`${entityLabel} updated.`)
      } else {
        await create(payload)
        notify(`${entityLabel} added.`)
      }
      await load()
      if (onDataChanged) onDataChanged()
    },
    [create, update, entityLabel, load, notify, onDataChanged],
  )

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return
    try {
      await remove(deleteTarget.id)
      notify(`${entityLabel} deleted.`)
      setDeleteTarget(null)
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message || `Failed to delete ${entityLabel}.`, 'error')
    }
  }, [deleteTarget, remove, entityLabel, load, notify, onDataChanged])

  return { items, setItems, loading, load, save, deleteTarget, setDeleteTarget, confirmDelete }
}
