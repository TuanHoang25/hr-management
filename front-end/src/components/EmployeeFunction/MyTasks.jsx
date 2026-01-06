import { useState, useEffect } from "react";
import axios from "axios";
import { Table, Button, Modal, Badge, Alert } from "react-bootstrap";
import { format } from "date-fns";

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:3000/api/task/employee",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setTasks(response.data);
    } catch (error) {
      setError("Lỗi khi lấy danh sách công việc",error);
    }
  };

  const handleSubmitTask = async (taskId) => {
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      await axios.post(
        `http://localhost:3000/api/task/submit/${taskId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Nộp bài thành công!");
      setShowModal(false);
      setFiles([]);
      fetchMyTasks();
    } catch (error) {
      setError("Lỗi khi nộp bài",error);
    }
  };

  const handleViewDetail = (task) => {
    setSelectedTask(task);
    setShowDetailModal(true);
  };

  return (
    <div className="container mt-4">
      {error && (
        <Alert variant="danger" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" onClose={() => setSuccess("")} dismissible>
          {success}
        </Alert>
      )}

      <h2 className="mb-4">Công việc của tôi</h2>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Công việc</th>
            <th>Deadline</th>
            <th>Trạng thái</th>
            <th>Điểm đánh giá</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>{task.title}</td>
              <td>{format(new Date(task.deadline), "dd/MM/yyyy HH:mm")}</td>
              <td>
                <Badge bg={task.status === "Đã nộp" ? "success" : "warning"}>
                  {task.status}
                </Badge>
              </td>
              <td>
                {task.evaluation?.score !== null ? (
                  <span
                    className={`badge ${
                      task.evaluation.score >= 8
                        ? "bg-success"
                        : task.evaluation.score >= 5
                        ? "bg-warning"
                        : "bg-danger"
                    }`}
                  >
                    {task.evaluation.score}/10
                  </span>
                ) : (
                  <Badge bg="secondary">Chưa đánh giá</Badge>
                )}
              </td>
              <td>
                <Button
                  variant="info"
                  size="sm"
                  className="me-2"
                  onClick={() => handleViewDetail(task)}
                >
                  Chi tiết
                </Button>
                {task.status !== "Đã nộp" &&
                  new Date() <= new Date(task.deadline) && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedTask(task);
                        setShowModal(true);
                      }}
                    >
                      Nộp bài
                    </Button>
                  )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal nộp bài */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Nộp bài: {selectedTask?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Chọn file</label>
            <input
              type="file"
              className="form-control"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files))}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <small className="text-muted">
              Hỗ trợ file: PDF, DOC, DOCX, JPG, PNG (Tối đa 10MB)
            </small>
          </div>
          <Button
            variant="primary"
            onClick={() => handleSubmitTask(selectedTask._id)}
            disabled={files.length === 0}
          >
            Nộp bài
          </Button>
        </Modal.Body>
      </Modal>

      {/* Modal xem chi tiết */}
      <Modal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Chi tiết công việc</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTask && (
            <div>
              <h5>Thông tin công việc</h5>
              <p>
                <strong>Tên công việc:</strong> {selectedTask.title}
              </p>
              <p>
                <strong>Mô tả:</strong> {selectedTask.description}
              </p>
              <p>
                <strong>Deadline:</strong>{" "}
                {format(new Date(selectedTask.deadline), "dd/MM/yyyy HH:mm")}
              </p>
              <p>
                <strong>Trạng thái:</strong>{" "}
                <Badge
                  bg={selectedTask.status === "Đã nộp" ? "success" : "warning"}
                >
                  {selectedTask.status}
                </Badge>
              </p>

              {/* Tài liệu tham khảo */}
              <h5 className="mt-4">Tài liệu tham khảo</h5>
              <ul className="list-unstyled">
                {selectedTask.referenceFiles.map((file, index) => (
                  <li key={index} className="mb-2">
                    <i className="bi bi-file-earmark-text me-2"></i>
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-decoration-none"
                    >
                      {file.fileName}
                    </a>
                  </li>
                ))}
              </ul>

              {/* File đã nộp */}
              {selectedTask.submittedFiles.length > 0 && (
                <>
                  <h5 className="mt-4">File đã nộp</h5>
                  <ul className="list-unstyled">
                    {selectedTask.submittedFiles.map((file, index) => (
                      <li key={index} className="mb-2">
                        <i className="bi bi-file-earmark-check me-2"></i>
                        <a
                          href={file.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-decoration-none"
                        >
                          {file.fileName}
                        </a>
                        <small className="text-muted ms-2">
                          (Nộp lúc:{" "}
                          {format(
                            new Date(file.submittedAt),
                            "dd/MM/yyyy HH:mm"
                          )}
                          )
                        </small>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {/* Đánh giá */}
              {selectedTask.evaluation?.score !== null && (
                <div className="mt-4 p-3 bg-light rounded">
                  <h5>Đánh giá từ admin</h5>
                  <p>
                    <strong>Điểm số:</strong>{" "}
                    <span
                      className={`badge ${
                        selectedTask.evaluation.score >= 8
                          ? "bg-success"
                          : selectedTask.evaluation.score >= 5
                          ? "bg-warning"
                          : "bg-danger"
                      }`}
                    >
                      {selectedTask.evaluation.score}/10
                    </span>
                  </p>
                  {selectedTask.evaluation.comment && (
                    <p>
                      <strong>Nhận xét:</strong>{" "}
                      {selectedTask.evaluation.comment}
                    </p>
                  )}
                  <small className="text-muted">
                    Đánh giá lúc:{" "}
                    {format(
                      new Date(selectedTask.evaluation.evaluatedAt),
                      "dd/MM/yyyy HH:mm"
                    )}
                  </small>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MyTasks;
