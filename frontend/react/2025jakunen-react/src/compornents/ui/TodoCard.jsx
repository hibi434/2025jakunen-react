import React from "react"
import { Link } from "react-router-dom"
import { TodoDelete } from "../pages/TodoDelete"

const TodoCard = ({ title, description, id, showCheckbox, checked, onCheck, completed, onDeleted }) => (
  <div className="border shadow-md rounded-md p-5 m-5 flex items-center bg-white dark:bg-gray-800 dark:text-white">
    {showCheckbox && (
      <input
        type="checkbox"
        className="mr-2"
        checked={checked}
        onChange={() => onCheck(id)}
      />
    )}
    <div className="flex-1">
      <h1 className={"text-2xl font-medium " + (completed ? "line-through text-gray-400 dark:text-gray-500" : "")}>
        {title}
      </h1>
      <p className={completed ? "line-through text-gray-400 dark:text-gray-500" : ""}>{description}</p>
    </div>
    <TodoDelete id={id} onDeleted={onDeleted} />
    <Link to={`/edit/${id}`} className="border ml-3 px-3 py-1 rounded dark:border-gray-400">
      編集
    </Link>
  </div>
)

export default TodoCard;
