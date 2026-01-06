import { useState, useEffect } from "react";
import axios from "axios";
import { Table, Button, Modal, Form, Alert } from "react-bootstrap";
import { format } from "date-fns";

const TaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    employeeEmail: "",
    files: [],
  });
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evaluationData, setEvaluationData] = useState({
    score: "",
    comment: "",
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:3000/api/task/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(response.data);
    } catch (error) {
      setError("Lỗi khi lấy danh sách công việc");
      console.error("Lỗi khi lấy danh sách công việc:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === "files") {
          formData[key].forEach((file) => {
            formDataToSend.append("files", file);
          });
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await axios.post(
        "http://localhost:3000/api/task/create",
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message);
        setShowModal(false);
        setFormData({
          title: "",
          description: "",
          deadline: "",
          employeeEmail: "",
          files: [],
        });
        fetchTasks();
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Lỗi khi tạo công việc";
      setError(errorMessage);
      console.error("Lỗi khi tạo công việc:", error);
    }
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, files: Array.from(e.target.files) });
  };

  const handleViewDetail = async (taskId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `http://localhost:3000/api/task/detail/${taskId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSelectedTask(response.data);
      setShowDetailModal(true);
    } catch (error) {
      setError("Lỗi khi lấy chi tiết công việc");
      console.error("Lỗi khi lấy chi tiết công việc:", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa công việc này?")) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:3000/api/task/delete/${taskId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuccess("Xóa công việc thành công!");
        fetchTasks();
      } catch (error) {
        setError("Lỗi khi xóa công việc");
        console.error("Lỗi khi xóa công việc:", error);
      }
    }
  };

  const handleEmailBlur = async (email) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `http://localhost:3000/api/employee/check-email?email=${email}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.data.exists) {
        setError("Email không tồn tại trong hệ thống");
      } else {
        setError("");
      }
    } catch (error) {
      console.error("Lỗi khi kiểm tra email:", error);
    }
  };

  const handleEvaluate = async (taskId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/task/evaluate/${taskId}`,
        evaluationData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess("Đánh giá công việc thành công!");
      setShowEvaluationModal(false);
      setEvaluationData({ score: "", comment: "" });
      fetchTasks();
    } catch (error) {
      setError(error.response?.data?.message || "Lỗi khi đánh giá công việc");
    }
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

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Quản lý Công việc</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          Tạo Công việc Mới
        </Button>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Email</th>
            <th>Mã nhân viên</th>
            <th>Công việc</th>
            <th>Deadline</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>{task.assignedTo?.userId?.email}</td>
              <td>{task.assignedTo?.employeeId}</td>
              <td>{task.title}</td>
              <td>{format(new Date(task.deadline), "dd/MM/yyyy HH:mm")}</td>
              <td>
                <span
                  className={`badge ${
                    task.status === "Đã nộp" ? "bg-success" : "bg-warning"
                  }`}
                >
                  {task.status}
                </span>
              </td>
              <td>
                <Button
                  variant="info"
                  size="sm"
                  className="me-2"
                  onClick={() => handleViewDetail(task._id)}
                >
                  Chi tiết
                </Button>
                {task.status === "Đã nộp" && !task.evaluation?.score && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="me-2"
                    onClick={() => {
                      setSelectedTask(task);
                      setShowEvaluationModal(true);
                    }}
                  >
                    Đánh giá
                  </Button>
                )}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteTask(task._id)}
                >
                  Xóa
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal tạo công việc mới */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Tạo Công việc Mới</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email nhân viên</Form.Label>
              <Form.Control
                type="email"
                value={formData.employeeEmail}
                onChange={(e) =>
                  setFormData({ ...formData, employeeEmail: e.target.value })
                }
                onBlur={(e) => handleEmailBlur(e.target.value)}
                required
              />
              <Form.Text className="text-muted">
                Nhập email của nhân viên đã được đăng ký trong hệ thống
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tên công việc</Form.Label>
              <Form.Control
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Mô tả công việc</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Deadline</Form.Label>
              <Form.Control
                type="datetime-local"
                value={formData.deadline}
                onChange={(e) =>
                  setFormData({ ...formData, deadline: e.target.value })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tài liệu tham khảo</Form.Label>
              <Form.Control
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              <Form.Text className="text-muted">
                Hỗ trợ file: PDF, DOC, DOCX, JPG, PNG (Tối đa 10MB)
              </Form.Text>
            </Form.Group>

            <Button variant="primary" type="submit">
              Tạo công việc
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal xem chi tiết công việc */}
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
              <h5>Thông tin cơ bản</h5>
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
                <strong>Trạng thái:</strong> {selectedTask.status}
              </p>

              <h5 className="mt-4">Tài liệu tham khảo</h5>
              <ul className="list-unstyled">
                {selectedTask.referenceFiles.map((file, index) => (
                  <li key={index}>
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {file.fileName}
                    </a>
                  </li>
                ))}
              </ul>

              {selectedTask.submittedFiles.length > 0 && (
                <>
                  <h5 className="mt-4">File đã nộp</h5>
                  <ul className="list-unstyled">
                    {selectedTask.submittedFiles.map((file, index) => (
                      <li key={index}>
                        <a
                          href={file.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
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
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Modal đánh giá */}
      <Modal
        show={showEvaluationModal}
        onHide={() => setShowEvaluationModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Đánh giá công việc</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Điểm số (0-10)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={evaluationData.score}
                onChange={(e) =>
                  setEvaluationData({
                    ...evaluationData,
                    score: e.target.value,
                  })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nhận xét</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={evaluationData.comment}
                onChange={(e) =>
                  setEvaluationData({
                    ...evaluationData,
                    comment: e.target.value,
                  })
                }
              />
            </Form.Group>
            <Button
              variant="primary"
              onClick={() => handleEvaluate(selectedTask._id)}
              disabled={!evaluationData.score}
            >
              Lưu đánh giá
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default TaskManagement;
