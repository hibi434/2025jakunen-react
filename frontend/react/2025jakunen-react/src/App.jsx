import { BrowserRouter, Routes, Route } from "react-router-dom"
import TodoAdd from "./compornents/pages/TodoAdd"
import { TodoListPage } from "./compornents/pages/TodoListPage"
import { TodoEdit } from "./compornents/pages/TodoEdit"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TodoListPage />} />
        <Route path="/add" element={<TodoAdd />} />
        <Route path="/edit/:id" element={<TodoEdit />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
