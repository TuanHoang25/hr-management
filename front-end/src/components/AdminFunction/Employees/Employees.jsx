import { useState, useEffect } from "react";
import {
  Button,
  Container,
  Row,
  Col,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
} from "reactstrap";
import api from "../../../utils/api";
import { FaEdit, FaTrash, FaEye, FaDollarSign, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom"; // Import Link

const FILE_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const Employees = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState(null);
  const [employeeData, setEmployeeData] = useState({
    name: "",
    email: "",
    dob: "",
    gender: "",
    maritalStatus: "",
    designation: "",
    departmentCode: "",
    role: "",
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments(); // Lấy danh sách nhân viên khi component được mount
  }, []);

  const fetchDepartments = async () => {
    try {
      const data = await api.get("/department");
      setDepartments(data.departments || []);
    } catch (error) {
      console.error("Có lỗi xảy ra khi lấy danh sách phòng ban:", error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await api.get("/employee");
      setEmployees(data.employees || []);
    } catch (error) {
      console.error("Có lỗi xảy ra khi lấy danh sách nhân viên:", error);
    }
  };

  const toggleModal = () => setModal(!modal);

  const handleEditEmployee = async (id) => {
    try {
      const data = await api.get(`/employee/${id}`);
      const employee = data.employees || data.employee;
      setEmployeeData({
        name: employee?.userId?.name || "",
        email: employee?.userId?.email || "",
        dob: employee?.dob || "",
        gender: employee?.gender || "",
        maritalStatus: employee?.maritalStatus || "",
        designation: employee?.designation || "",
        departmentCode: employee?.departmentId?.departmentCode || "",
        role: employee?.role || "",
      });
      setEditEmployeeId(id);
      toggleModal(); // Mở modal
    } catch (error) {
      console.error("Có lỗi xảy ra khi lấy thông tin nhân viên:", error);
    }
  };

  const handleUpdateEmployee = async () => {
    try {
      await api.put(`/employee/${editEmployeeId}`, employeeData);
      await fetchEmployees(); // Cập nhật lại danh sách nhân viên
      toggleModal(); // Đóng modal
    } catch (error) {
      console.error("Có lỗi xảy ra khi cập nhật nhân viên:", error);
    }
  };

  return (
    <Container className="mt-5">
      <h1 className="text-center mb-4" style={{ color: "#4CAF50" }}>
        Danh Sách Nhân Viên
      </h1>
      <Link to="/admin-dashboard/create-employees">
        <Button color="primary" className="mb-3">
          <FaPlus /> Tạo Tài Khoản Nhân Viên Mới
        </Button>
      </Link>
      <Row>
        <Col>
          <Table striped>
            <thead>
              <tr>
                <th>Hình Ảnh</th>
                <th>Tên</th>
                <th>Ngày Sinh</th>
                <th>Vị Trí</th>
                <th>Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <img
                      src={`${FILE_BASE_URL}/${employee.userId.image}`}
                      alt={employee.userId.name}
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "50%",
                      }}
                    />
                  </td>
                  <td>{employee.userId.name}</td>
                  <td>{new Date(employee.dob).toLocaleDateString()}</td>
                  <td>
                    {departments.find(
                      (d) =>
                        d.departmentCode ===
                          employee.departmentId?.departmentCode ||
                        d._id === employee.departmentId?._id,
                    )?.name ||
                      employee.departmentId?.name ||
                      "N/A"}
                  </td>
                  <td>
                    <Button
                      color="warning"
                      className="mr-2"
                      onClick={() => handleEditEmployee(employee.employeeId)}
                    >
                      <FaEdit /> Sửa
                    </Button>
                    <Button color="danger" className="mr-2">
                      <FaTrash /> Xóa
                    </Button>
                    <Button
                      color="info"
                      className="mr-2"
                      onClick={() => handleEditEmployee(employee.employeeId)}
                    >
                      <FaEye /> Xem
                    </Button>
                    <Button color="success">
                      <FaDollarSign /> Lương
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>

      {/* Modal để chỉnh sửa nhân viên */}
      <Modal isOpen={modal} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>Chỉnh Sửa Nhân Viên</ModalHeader>
        <ModalBody>
          <Form>
            <FormGroup>
              <Label for="name">Tên</Label>
              <Input
                type="text"
                id="name"
                value={employeeData.name}
                onChange={(e) =>
                  setEmployeeData({ ...employeeData, name: e.target.value })
                }
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input
                type="email"
                id="email"
                value={employeeData.email}
                onChange={(e) =>
                  setEmployeeData({ ...employeeData, email: e.target.value })
                }
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="dob">Ngày Sinh</Label>
              <Input
                type="date"
                id="dob"
                value={employeeData.dob}
                onChange={(e) =>
                  setEmployeeData({ ...employeeData, dob: e.target.value })
                }
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="gender">Giới Tính</Label>
              <Input
                type="select"
                id="gender"
                value={employeeData.gender}
                onChange={(e) =>
                  setEmployeeData({ ...employeeData, gender: e.target.value })
                }
                required
              >
                <option value="">Chọn Giới Tính</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="maritalStatus">Tình Trạng Hôn Nhân</Label>
              <Input
                type="select"
                id="maritalStatus"
                value={employeeData.maritalStatus}
                onChange={(e) =>
                  setEmployeeData({
                    ...employeeData,
                    maritalStatus: e.target.value,
                  })
                }
                required
              >
                <option value="">Chọn Tình Trạng Hôn Nhân</option>
                <option value="single">Độc thân</option>
                <option value="married">Kết hôn</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="designation">Chức Vụ</Label>
              <Input
                type="text"
                id="designation"
                value={employeeData.designation}
                onChange={(e) =>
                  setEmployeeData({
                    ...employeeData,
                    designation: e.target.value,
                  })
                }
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="department">Phòng Ban</Label>
              <Input
                type="select"
                name="departmentCode"
                id="department"
                value={employeeData.departmentCode}
                onChange={(e) =>
                  setEmployeeData({
                    ...employeeData,
                    departmentCode: e.target.value,
                  })
                }
                required
              >
                <option value="">Chọn Phòng Ban</option>
                {departments.map((dept) => (
                  <option
                    key={dept._id}
                    value={dept.departmentCode}
                    title={dept.description}
                  >
                    {dept.name} ({dept.departmentCode})
                  </option>
                ))}
              </Input>
              {employeeData.departmentCode && (
                <small className="text-muted d-block mt-2">
                  {
                    departments.find(
                      (d) => d.departmentCode === employeeData.departmentCode,
                    )?.description
                  }
                </small>
              )}
            </FormGroup>
            <FormGroup>
              <Label for="role">Vai Trò</Label>
              <Input
                type="select"
                id="role"
                value={employeeData.role}
                onChange={(e) =>
                  setEmployeeData({ ...employeeData, role: e.target.value })
                }
                required
              >
                <option value="user">Nhân Viên</option>
                <option value="admin">Quản Trị Viên</option>
              </Input>
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={handleUpdateEmployee}>
            Cập Nhật
          </Button>
          <Button color="secondary" onClick={toggleModal}>
            Hủy
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
};

export default Employees;
