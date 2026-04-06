import { useState, useEffect } from "react";
import {
  Button,
  Container,
  Form,
  FormGroup,
  Label,
  Input,
  Row,
  Col,
} from "reactstrap";
import api from "../../../utils/api";
import { useNavigate } from "react-router-dom";

const CreateEmployees = () => {
  const [departments, setDepartments] = useState([]);
  const [employeeData, setEmployeeData] = useState({
    name: "",
    email: "",
    password: "",
    dob: "",
    gender: "",
    maritalStatus: "",
    designation: "",
    departmentCode: "",
    role: "user",
    image: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchDepartments(); // Lấy danh sách phòng ban khi component được mount
  }, []);

  const fetchDepartments = async () => {
    try {
      const data = await api.get("/department");
      setDepartments(data.departments || []);
    } catch (error) {
      console.error("Có lỗi xảy ra khi lấy danh sách phòng ban:", error);
    }
  };

  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setEmployeeData({ ...employeeData, [name]: value });
  // };
  //   Đã xử lý riêng trường hình ảnh
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setEmployeeData((prevData) => ({ ...prevData, [name]: files[0] }));
    } else {
      setEmployeeData({ ...employeeData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const employeeDataObj = new FormData();
    Object.keys(employeeData).forEach((key) => {
      employeeDataObj.append(key, employeeData[key]);
    });

    try {
      await api.post("/employee/create", employeeDataObj, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      navigate("/admin-dashboard/employees");
    } catch (error) {
      alert(error?.message || "Lỗi khi tạo nhân viên");
    }
  };

  return (
    <Container className="mt-5">
      <h1 className="text-center mb-4" style={{ color: "#4CAF50" }}>
        Tạo Tài Khoản Nhân Viên Mới
      </h1>
      <Form onSubmit={handleSubmit}>
        <FormGroup className="text-center mb-4">
          <Label for="image">Hình Ảnh</Label>
          <Input
            type="file"
            name="image"
            id="image"
            onChange={handleChange}
            required
          />
        </FormGroup>
        <Row>
          <Col md={6}>
            <FormGroup>
              <Label for="name">Tên</Label>
              <Input
                type="text"
                name="name"
                id="name"
                value={employeeData.name}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input
                type="email"
                name="email"
                id="email"
                value={employeeData.email}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="password">Mật Khẩu</Label>
              <Input
                type="password"
                name="password"
                id="password"
                value={employeeData.password}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="designationField">Chức Danh</Label>
              <Input
                type="text"
                name="designation"
                id="designationField"
                placeholder="Ví dụ: Developer, Manager, HR"
                value={employeeData.designation}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="dob">Ngày Sinh</Label>
              <Input
                type="date"
                name="dob"
                id="dob"
                value={employeeData.dob}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="role">Vai Trò</Label>
              <Input
                type="select"
                name="role"
                id="role"
                value={employeeData.role}
                onChange={handleChange}
                required
              >
                <option value="user">Nhân Viên</option>
                <option value="admin">Quản Trị Viên</option>
              </Input>
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="gender">Giới Tính</Label>
              <Input
                type="select"
                name="gender"
                id="gender"
                value={employeeData.gender}
                onChange={handleChange}
                required
              >
                <option value="">Chọn Giới Tính</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="maritalStatus">Hôn Nhân</Label>
              <Input
                type="select"
                name="maritalStatus"
                id="maritalStatus"
                value={employeeData.maritalStatus}
                onChange={handleChange}
                required
              >
                <option value="">Chọn Tình Trạng Hôn Nhân</option>
                <option value="single">Độc thân</option>
                <option value="married">Kết hôn</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="departmentCode">Phòng Ban</Label>
              <Input
                type="select"
                name="departmentCode"
                id="departmentCode"
                value={employeeData.departmentCode}
                onChange={handleChange}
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
          </Col>
        </Row>
        <Button color="primary" type="submit" className="mt-3">
          Tạo Mới
        </Button>
      </Form>
    </Container>
  );
};

export default CreateEmployees;
