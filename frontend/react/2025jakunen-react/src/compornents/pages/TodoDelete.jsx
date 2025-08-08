import { useState } from "react"

const API_ROOT = "http://localhost:3001"

export function TodoDelete({ id, onDeleted }) {
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const deleteTodo = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_ROOT}/api/todos/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("削除失敗")
      setShowModal(false)
      if (onDeleted) onDeleted()
      alert("削除成功しました")
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button className="border bg-red-200 px-3 py-1 ml-2 rounded" onClick={() => setShowModal(true)}>
        削除
      </button>
      {showModal && (
        <div className="fixed z-50 left-0 top-0 w-full h-full flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 p-8 rounded max-w-sm w-full">
            <p>本当に削除しますか？</p>
            {error && <p className="text-red-600">{error}</p>}
            <div className="mt-4 flex gap-4 justify-end">
              <button className="bg-rose-400 px-4 py-2 rounded text-white" onClick={deleteTodo} disabled={loading}>
                {loading ? "削除中…" : "削除"}
              </button>
              <button className="bg-gray-300 px-4 py-2 rounded" onClick={() => setShowModal(false)} disabled={loading}>
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
