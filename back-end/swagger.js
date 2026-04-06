import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'HRM Task Management API',
            version: '1.0.0',
            description: 'API documentation for HRM (Human Resource Management) Task Management System',
            contact: {
                name: 'Development Team',
                email: 'dev@hrm.local'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Development Server'
            }
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'JWT Authorization header using the Bearer scheme'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    required: ['name', 'email', 'password', 'role'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'User ID'
                        },
                        name: {
                            type: 'string',
                            description: 'User username'
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email'
                        },
                        password: {
                            type: 'string',
                            description: 'User password (hashed)'
                        },
                        role: {
                            type: 'string',
                            enum: ['admin', 'user'],
                            description: 'User role'
                        },
                        image: {
                            type: 'string',
                            nullable: true,
                            description: 'User profile image URL'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Employee: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Employee ID'
                        },
                        userId: {
                            type: 'string',
                            description: 'Associated User ID'
                        },
                        employeeId: {
                            type: 'string',
                            description: 'Unique employee ID (format: Emp_XXXXX)'
                        },
                        dob: {
                            type: 'string',
                            format: 'date',
                            description: 'Date of birth'
                        },
                        gender: {
                            type: 'string',
                            description: 'Employee gender'
                        },
                        maritalStatus: {
                            type: 'string',
                            description: 'Marital status'
                        },
                        designation: {
                            type: 'string',
                            description: 'Job designation/title'
                        },
                        departmentId: {
                            type: 'string',
                            description: 'Department ID (MongoDB ObjectId)'
                        },
                        location: {
                            type: 'string',
                            description: 'Work location'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Department: {
                    type: 'object',
                    required: ['name', 'description', 'departmentCode'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Department ID'
                        },
                        name: {
                            type: 'string',
                            description: 'Department name'
                        },
                        departmentCode: {
                            type: 'string',
                            description: 'Unique department code (auto-generated, format: DEPT_XXXXX)'
                        },
                        description: {
                            type: 'string',
                            description: 'Department description'
                        },
                        staffCount: {
                            type: 'integer',
                            default: 0,
                            description: 'Number of staff in department'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Task: {
                    type: 'object',
                    required: ['title', 'description', 'category', 'startDate', 'deadline', 'createdBy', 'assignedTo'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Task ID'
                        },
                        taskCode: {
                            type: 'string',
                            description: 'Unique task code (auto-generated, format: TASK-YYYYMMDD-XXXXX)'
                        },
                        title: {
                            type: 'string',
                            description: 'Task title'
                        },
                        description: {
                            type: 'string',
                            description: 'Task description'
                        },
                        priority: {
                            type: 'string',
                            enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
                            default: 'MEDIUM',
                            description: 'Task priority level'
                        },
                        category: {
                            type: 'string',
                            enum: ['Họp hành', 'Lập trình', 'Thiết kế', 'Tuyển dụng', 'Báo cáo', 'Khác'],
                            description: 'Task category'
                        },
                        tags: {
                            type: 'array',
                            items: { type: 'string' },
                            description: 'Task tags'
                        },
                        projectId: {
                            type: 'string',
                            nullable: true,
                            description: 'Associated project ID'
                        },
                        departmentId: {
                            type: 'string',
                            nullable: true,
                            description: 'Associated department ID'
                        },
                        createdBy: {
                            type: 'string',
                            description: 'Creator Employee ID'
                        },
                        assignedTo: {
                            type: 'string',
                            description: 'Assigned Employee ID'
                        },
                        startDate: {
                            type: 'string',
                            format: 'date-time'
                        },
                        deadline: {
                            type: 'string',
                            format: 'date-time'
                        },
                        estimatedTime: {
                            type: 'object',
                            properties: {
                                value: { type: 'number' },
                                unit: {
                                    type: 'string',
                                    enum: ['minutes', 'hours', 'days', 'weeks'],
                                    default: 'hours'
                                }
                            }
                        },
                        actualTime: {
                            type: 'object',
                            properties: {
                                value: { type: 'number' },
                                unit: {
                                    type: 'string',
                                    enum: ['minutes', 'hours', 'days', 'weeks']
                                }
                            }
                        },
                        completedAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true
                        },
                        status: {
                            type: 'string',
                            enum: ['TODO', 'IN_PROGRESS', 'REVIEWING', 'DONE', 'CANCELLED', 'OVERDUE'],
                            default: 'TODO',
                            description: 'Task status'
                        },
                        progressPercentage: {
                            type: 'integer',
                            minimum: 0,
                            maximum: 100,
                            default: 0,
                            description: 'Task completion percentage'
                        },
                        checklists: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    _id: { type: 'string' },
                                    title: { type: 'string' },
                                    completed: { type: 'boolean', default: false },
                                    description: { type: 'string' },
                                    order: { type: 'integer' },
                                    createdAt: { type: 'string', format: 'date-time' }
                                }
                            }
                        },
                        referenceFiles: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    fileName: { type: 'string' },
                                    fileUrl: { type: 'string' },
                                    cloudinaryId: { type: 'string' },
                                    uploadedAt: { type: 'string', format: 'date-time' }
                                }
                            }
                        },
                        submittedFiles: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    fileName: { type: 'string' },
                                    fileUrl: { type: 'string' },
                                    cloudinaryId: { type: 'string' },
                                    submittedAt: { type: 'string', format: 'date-time' }
                                }
                            }
                        },
                        resultDescription: {
                            type: 'string',
                            description: 'Description of task result'
                        },
                        resultLink: {
                            type: 'string',
                            description: 'Link to task result/deliverable'
                        },
                        comments: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    _id: { type: 'string' },
                                    author: { type: 'string' },
                                    content: { type: 'string' },
                                    attachments: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                fileName: { type: 'string' },
                                                fileUrl: { type: 'string' },
                                                cloudinaryId: { type: 'string' }
                                            }
                                        }
                                    },
                                    createdAt: { type: 'string', format: 'date-time' },
                                    updatedAt: { type: 'string', format: 'date-time' }
                                }
                            }
                        },
                        evaluation: {
                            type: 'object',
                            properties: {
                                score: { type: 'number', minimum: 0, maximum: 10, nullable: true },
                                comment: { type: 'string' },
                                evaluatedBy: { type: 'string' },
                                evaluatedAt: { type: 'string', format: 'date-time' }
                            }
                        },
                        isArchived: {
                            type: 'boolean',
                            default: false
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Leave: {
                    type: 'object',
                    required: ['employeeId', 'leaveType', 'startDate', 'endDate', 'reason'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Leave ID'
                        },
                        employeeId: {
                            type: 'string',
                            description: 'Employee ID'
                        },
                        leaveType: {
                            type: 'string',
                            enum: ['Lý do cá nhân', 'Lịch công tác', 'Lý do sức khỏe', 'Thời tiết', 'Lý do gia đình'],
                            description: 'Type of leave'
                        },
                        startDate: {
                            type: 'string',
                            format: 'date'
                        },
                        endDate: {
                            type: 'string',
                            format: 'date'
                        },
                        reason: {
                            type: 'string',
                            description: 'Reason for leave'
                        },
                        proof: {
                            type: 'string',
                            nullable: true,
                            description: 'Proof document URL'
                        },
                        status: {
                            type: 'string',
                            enum: ['Pending', 'Approved', 'Rejected'],
                            default: 'Pending'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Attendence: {
                    type: 'object',
                    required: ['employeeId', 'date', 'qrCodeValue'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Attendance ID'
                        },
                        employeeId: {
                            type: 'string',
                            description: 'Employee ID'
                        },
                        date: {
                            type: 'string',
                            format: 'date',
                            description: 'Attendance date'
                        },
                        checkInTime: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                            description: 'Check-in time'
                        },
                        checkOutTime: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                            description: 'Check-out time'
                        },
                        qrCodeValue: {
                            type: 'string',
                            description: 'QR code value'
                        }
                    }
                },
                Application: {
                    type: 'object',
                    required: ['name', 'email', 'phone', 'aspiration', 'cv', 'languageCertificate', 'skillCertificate', 'languageProof', 'skillProof'],
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'Application ID'
                        },
                        name: {
                            type: 'string',
                            description: 'Applicant name'
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'Applicant email'
                        },
                        phone: {
                            type: 'string',
                            description: 'Applicant phone number'
                        },
                        aspiration: {
                            type: 'string',
                            description: 'Position aspiration'
                        },
                        cv: {
                            type: 'string',
                            description: 'CV file URL'
                        },
                        languageCertificate: {
                            type: 'string',
                            description: 'Language certificate URL'
                        },
                        skillCertificate: {
                            type: 'string',
                            description: 'Skill certificate URL'
                        },
                        languageProof: {
                            type: 'string',
                            description: 'Language proof document URL'
                        },
                        skillProof: {
                            type: 'string',
                            description: 'Skill proof document URL'
                        },
                        status: {
                            type: 'string',
                            enum: ['pending', 'approved', 'rejected'],
                            default: 'pending'
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time'
                        }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean'
                        },
                        message: {
                            type: 'string'
                        },
                        statusCode: {
                            type: 'integer'
                        }
                    }
                }
            }
        }
    },
    apis: [
        './routes/auth.js',
        './routes/task.js',
        './routes/employee.js',
        './routes/department.js',
        './routes/attendence.js',
        './routes/leave.js',
        './routes/application.js',
        './routes/dashboard.js'
    ]
};

export const specs = swaggerJsdoc(options);
