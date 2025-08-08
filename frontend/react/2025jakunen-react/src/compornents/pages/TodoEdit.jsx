import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

const API_ROOT = "http://localhost:3001"

export function TodoEdit() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchTodo = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_ROOT}/api/todos/${id}`)
        if (!res.ok) throw new Error("データ取得に失敗しました")
        const data = await res.json()
        setTitle(data.title || "")
        setDescription(data.description || "")
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    fetchTodo()
  }, [id])

  const handleEdit = async () => {
    if (!title.trim()) {
      alert("タイトルは必須です")
      return
    }
    if (!window.confirm("編集してよろしいですか？")) return

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_ROOT}/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })
      if (!res.ok) throw new Error("編集に失敗しました")
      alert("編集に成功しました")
      navigate("/")
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-4">読み込み中...</div>

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">編集</h2>
      {error && <p className="mb-4 text-red-600">{error}</p>}

      <label className="block mb-2">
        タイトル
        <input
          type="text"
          className="border w-full p-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          placeholder="タイトルを入力してください"
        />
      </label>

      <label className="block mb-4">
        説明
        <textarea
          className="border w-full p-2 rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={loading}
          placeholder="説明を入力してください"
          rows={4}
        />
      </label>

      <button
        onClick={handleEdit}
        disabled={loading}
        className="bg-teal-500 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "保存中…" : "保存"}
      </button>
    </div>
  )
}
