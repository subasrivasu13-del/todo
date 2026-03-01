import { useEffect, useState } from "react"

export default function Todo() {

    const [title, setTitle] = useState("");
    const [description, setDesciption] = useState("");
    const [todos, setTodos] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editId, setEditId] = useState(-1);

    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDesciption] = useState("");

    const apiUrl = "http://localhost:8000"

    // ================= FETCH ALL TODOS =================
    const getItems = () => {
        fetch(apiUrl + "/todos")
            .then((res) => res.json())
            .then((data) => {
                console.log("Backend Response:", data);

                // ✅ Ensure we always set an array
                if (Array.isArray(data)) {
                    setTodos(data);
                } else if (Array.isArray(data.todos)) {
                    setTodos(data.todos);
                } else {
                    setTodos([]);
                }
            })
            .catch(() => setError("Failed to fetch todos"));
    }

    useEffect(() => {
        getItems()
    }, [])

    // ================= ADD TODO =================
    const handleSubmit = () => {
        setError("")

        if (title.trim() && description.trim()) {

            fetch(apiUrl + "/todos", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description })
            })
                .then((res) => res.json())
                .then((newTodo) => {

                    // ✅ Add real backend response (with _id)
                    setTodos([...todos, newTodo])

                    setTitle("")
                    setDesciption("")
                    setMessage("Item added successfully")

                    setTimeout(() => setMessage(""), 3000)
                })
                .catch(() => setError("Unable to create Todo item"))
        }
    }

    // ================= EDIT =================
    const handleEdit = (item) => {
        setEditId(item._id)
        setEditTitle(item.title)
        setEditDesciption(item.description)
    }

    // ================= UPDATE =================
    const handleUpdate = () => {
        setError("")

        if (editTitle.trim() && editDescription.trim()) {

            fetch(apiUrl + "/todos/" + editId, {
                method: "PUT",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: editTitle,
                    description: editDescription
                })
            })
                .then((res) => {
                    if (res.ok) {

                        const updatedTodos = todos.map((item) =>
                            item._id === editId
                                ? { ...item, title: editTitle, description: editDescription }
                                : item
                        )

                        setTodos(updatedTodos)

                        setEditId(-1)
                        setMessage("Item updated successfully")
                        setTimeout(() => setMessage(""), 3000)
                    }
                })
                .catch(() => setError("Unable to update Todo item"))
        }
    }

    const handleEditCancel = () => {
        setEditId(-1)
    }

    // ================= DELETE =================
    const handleDelete = (id) => {
        if (window.confirm("Are you sure want to delete?")) {

            fetch(apiUrl + "/todos/" + id, {
                method: "DELETE"
            })
                .then(() => {
                    setTodos(todos.filter((item) => item._id !== id))
                })
        }
    }

    return (
        <>
            <div className="row p-3 bg-success text-light">
                <h1>ToDo Project with MERN stack</h1>
            </div>

            <div className="row">
                <h3>Add Item</h3>

                {message && <p className="text-success">{message}</p>}

                <div className="form-group d-flex gap-2">
                    <input
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="form-control"
                    />

                    <input
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDesciption(e.target.value)}
                        className="form-control"
                    />

                    <button className="btn btn-dark" onClick={handleSubmit}>
                        Submit
                    </button>
                </div>

                {error && <p className="text-danger">{error}</p>}
            </div>

            <div className="row mt-3">
                <h3>Tasks</h3>

                <div className="col-md-6">
                    <ul className="list-group">

                        {Array.isArray(todos) && todos.map((item) => (
                            <li
                                key={item._id}
                                className="list-group-item bg-info d-flex justify-content-between align-items-center my-2"
                            >

                                <div className="d-flex flex-column me-2">

                                    {editId !== item._id ? (
                                        <>
                                            <span className="fw-bold">{item.title}</span>
                                            <span>{item.description}</span>
                                        </>
                                    ) : (
                                        <div className="form-group d-flex gap-2">
                                            <input
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                className="form-control"
                                            />
                                            <input
                                                value={editDescription}
                                                onChange={(e) => setEditDesciption(e.target.value)}
                                                className="form-control"
                                            />
                                        </div>
                                    )}

                                </div>

                                <div className="d-flex gap-2">

                                    {editId !== item._id ? (
                                        <>
                                            <button
                                                className="btn btn-warning"
                                                onClick={() => handleEdit(item)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-danger"
                                                onClick={() => handleDelete(item._id)}
                                            >
                                                Delete
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                className="btn btn-warning"
                                                onClick={handleUpdate}
                                            >
                                                Update
                                            </button>

                                            <button
                                                className="btn btn-danger"
                                                onClick={handleEditCancel}
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                </div>
                            </li>
                        ))}

                    </ul>
                </div>
            </div>
        </>
    )
}