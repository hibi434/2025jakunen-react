import { useEffect, useState } from "react"
import TodoCard from "../ui/TodoCard"
import { Link } from "react-router-dom"

const API_ROOT = "http://localhost:3001"

export function TodoListPage() {
  const [todos, setTodos] = useState([])
  const [selectMode, setSelectMode] = useState(false)
  const [checkedMap, setCheckedMap] = useState({})
  const [filter, setFilter] = useState("all")
  const [sort, setSort] = useState("created_at")
  const [searchText, setSearchText] = useState("")
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true"
  })

  const fetchAllTodos = () => {
    setLoading(true)
    setError(null)
    let url = `${API_ROOT}/api/todos?`
    if (search.trim() !== "") url += `q=${encodeURIComponent(search)}&`
    url += `sort=${sort}`

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("API通信エラー")
        return res.json()
      })
      .then(setTodos)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchAllTodos()
  }, [sort, search])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
    localStorage.setItem("darkMode", darkMode ? "true" : "false")
  }, [darkMode])

  const filteredTodos = todos.filter((todo) => {
    if (filter === "all") return true
    if (filter === "completed") return todo.completed === true
    if (filter === "incompleted") return todo.completed === false
    return true
  })

  const handleCheck = (id) =>
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }))

  const startSelectMode = () => {
    const initialMap = {}
    todos.forEach((todo) => {
      initialMap[todo.id] = todo.completed
    })
    setCheckedMap(initialMap)
    setSelectMode(true)
  }

  const handleChangeStatus = async () => {
    setLoading(true)
    try {
      await Promise.all(
        Object.entries(checkedMap).map(([id, checked]) =>
          fetch(`${API_ROOT}/api/todos/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: checked }),
          })
        )
      )
      setCheckedMap({})
      setSelectMode(false)
      fetchAllTodos()
    } catch (e) {
      setError("状態変更エラー: " + e.message)
    }
    setLoading(false)
  }

  const handleBulkDelete = async () => {
    if (!window.confirm("選択したタスクを全て削除します。よろしいですか？")) return
    setLoading(true)
    try {
      await Promise.all(
        Object.entries(checkedMap)
          .filter(([id, checked]) => checked)
          .map(([id]) =>
            fetch(`${API_ROOT}/api/todos/${id}`, {
              method: "DELETE",
            })
          )
      )
      setCheckedMap({})
      setSelectMode(false)
      fetchAllTodos()
    } catch (e) {
      setError("一括削除エラー: " + e.message)
    }
    setLoading(false)
  }

  const checkAll = () => {
    const allChecked = {}
    filteredTodos.forEach((todo) => {
      allChecked[todo.id] = true
    })
    setCheckedMap(allChecked)
  }

  const uncheckAll = () => {
    const noneChecked = {}
    filteredTodos.forEach((todo) => {
      noneChecked[todo.id] = false
    })
    setCheckedMap(noneChecked)
  }

  const handleCancel = () => {
    setCheckedMap({})
    setSelectMode(false)
  }

  const downloadData = (type) => {
    const exportData = filteredTodos
    let dataStr, filename
    if (type === "json") {
      dataStr = JSON.stringify(exportData, null, 2)
      filename = "todos.json"
    } else {
      const headers = [
        "id",
        "title",
        "description",
        "completed",
        "created_at",
        "updated_at",
      ]
      const csv = [
        headers.join(","),
        ...exportData.map((todo) =>
          headers.map((f) => JSON.stringify(todo[f] ?? "")).join(",")
        ),
      ].join("\n")
      dataStr = csv
      filename = "todos.csv"
    }
    const blob = new Blob([dataStr], {
      type: type === "json" ? "application/json" : "text/csv",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await fetch(`${API_ROOT}/api/todos/${id}`, { method: "DELETE" })
      fetchAllTodos()
    } catch (e) {
      setError("削除エラー: " + e.message)
    }
    setLoading(false)
  }

  return (
    <div>
      <div className="py-2 px-2 flex flex-wrap gap-2 items-center mb-3">
        <button
          className="border px-2 py-1 rounded bg-gray-100 dark:bg-gray-800"
          onClick={() => setDarkMode((v) => !v)}
        >
          {darkMode ? "ライト" : "ダーク"} モード
        </button>
        <Link to="/add" className="border bg-teal-300 w-fit p-1 rounded">
          タスク追加
        </Link>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border p-1"
        >
          <option value="all">すべて</option>
          <option value="incompleted">未完了</option>
          <option value="completed">完了</option>
        </select>
        <input
          type="text"
          placeholder="検索"
          className="border p-1"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setSearch(searchText.trim())
            }
          }}
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border p-1"
        >
          <option value="created_at">作成日時</option>
          <option value="updated_at">更新日時</option>
        </select>
        <button
          onClick={() => downloadData("json")}
          className="border px-2 bg-indigo-200"
        >
          JSON出力
        </button>
        <button
          onClick={() => downloadData("csv")}
          className="border px-2 bg-orange-200"
        >
          CSV出力
        </button>
        {!selectMode ? (
          <button
            className="border bg-teal-300 w-fit p-1"
            onClick={startSelectMode}
          >
            一括操作
          </button>
        ) : (
          <>
            <button
              className="border bg-teal-300 w-fit p-1"
              onClick={handleChangeStatus}
            >
              状態一括変更
            </button>
            <button
              onClick={handleBulkDelete}
              className="border bg-rose-300 px-2"
            >
              一括削除
            </button>
            <button onClick={checkAll} className="border bg-gray-200 px-2">
              全選択
            </button>
            <button onClick={uncheckAll} className="border bg-gray-200 px-2">
              全解除
            </button>
            <button
              className="border bg-gray-200 w-fit p-1"
              onClick={handleCancel}
            >
              キャンセル
            </button>
          </>
        )}
      </div>
      {loading && <div className="p-2">読み込み中...</div>}
      {error && (
        <div className="bg-rose-100 text-rose-700 p-2 mb-4 rounded">{error}</div>
      )}
      <div className="grid grid-cols-1 gap-3 m-5">
        {filteredTodos.map((todo) => (
          <TodoCard
            key={todo.id}
            id={todo.id}
            title={todo.title}
            description={todo.description}
            showCheckbox={selectMode}
            checked={selectMode ? !!checkedMap[todo.id] : todo.completed}
            onCheck={handleCheck}
            completed={selectMode ? checkedMap[todo.id] : todo.completed}
            onDeleted={() => fetchAllTodos()}
            onDelete={() => handleDelete(todo.id)}
          />
        ))}
      </div>
    </div>
  )
}
