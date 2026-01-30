import React, { useState } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Empty,
  Modal,
  Row,
  Col,
  Statistic,
  Tooltip,
  Badge,
  Progress,
  Alert
} from "antd";
import {
  DeleteOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  StopOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const ScheduledDeletionsPanel = ({
  scheduledDeletions = [],
  loading = false,
  onCancel = () => {}
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimeRemaining = (ms) => {
    if (ms <= 0) return "Deleting now...";
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getProgressStatus = (timeRemaining) => {
    const totalPercent = 100;
    // Calculate progress based on a fixed reference (24 hours)
    const fixedReference = 24 * 60 * 60 * 1000; // 24 hours
    const elapsed = fixedReference - timeRemaining;
    const percent = Math.min(100, Math.max(0, (elapsed / fixedReference) * 100));
    
    if (percent > 75) return "exception";
    if (percent > 50) return "normal";
    return "active";
  };

  const handleCancelSchedule = (scheduleId, studentName) => {
    Modal.confirm({
      title: "Cancel Scheduled Deletion",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to cancel the scheduled deletion for ${studentName}? This action cannot be undone.`,
      okText: "Yes, Cancel It",
      okType: "danger",
      cancelText: "No, Keep It",
      onOk: () => {
        onCancel(scheduleId);
      }
    });
  };

  const columns = [
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 80,
      render: (status) => {
        const statusConfig = {
          pending: { color: "processing", icon: "⏳", label: "Pending" },
          executing: { color: "warning", icon: "⚙️", label: "Executing" },
          completed: { color: "success", icon: "✓", label: "Completed" },
          cancelled: { color: "error", icon: "✕", label: "Cancelled" }
        };
        const config = statusConfig[status] || statusConfig.pending;
        return (
          <Badge status={config.color} text={config.label} />
        );
      }
    },
    {
      title: "Student Name",
      dataIndex: "studentName",
      key: "studentName",
      render: (text) => <strong>{text}</strong>
    },
    {
      title: "Email",
      dataIndex: "studentEmail",
      key: "studentEmail",
      render: (text) => <span style={{ fontSize: 12, color: "#666" }}>{text}</span>
    },
    {
      title: "Scheduled For",
      key: "scheduled",
      width: 150,
      render: (_, record) => (
        <Tooltip title={dayjs(record.deletionDateTime).format("YYYY-MM-DD HH:mm:ss")}>
          <Space size={4} direction="vertical" style={{ fontSize: 12 }}>
            <div>
              <CalendarOutlined /> {record.scheduledDay}
            </div>
            <div>
              <ClockCircleOutlined /> {record.scheduledTime}
            </div>
          </Space>
        </Tooltip>
      )
    },
    {
      title: "Countdown",
      key: "timeRemaining",
      width: 120,
      render: (_, record) => {
        const timeRemaining = new Date(record.deletionDateTime) - currentTime;
        const formatted = formatTimeRemaining(timeRemaining);
        const progressPercent = Math.min(
          100,
          Math.max(0, ((new Date(record.deletionDateTime) - new Date(record.createdAt)) / (new Date(record.deletionDateTime) - new Date(record.createdAt))) * 100 - (timeRemaining / (new Date(record.deletionDateTime) - new Date(record.createdAt))) * 100)
        );

        return (
          <Tooltip title={`Time remaining: ${formatted}`}>
            <div>
              <Progress
                percent={Math.max(0, 100 - progressPercent)}
                status={timeRemaining <= 0 ? "exception" : "active"}
                size="small"
                format={() => formatted}
                strokeColor={timeRemaining <= 300000 ? "#ff4d4f" : undefined}
              />
            </div>
          </Tooltip>
        );
      }
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 120,
      render: (date) => (
        <Tooltip title={dayjs(date).format("YYYY-MM-DD HH:mm:ss")}>
          <span>{dayjs(date).fromNow()}</span>
        </Tooltip>
      )
    },
    {
      title: "Notes",
      dataIndex: "notes",
      key: "notes",
      width: 150,
      render: (text) => text ? (
        <Tooltip title={text}>
          <span style={{ color: "#666", fontSize: 12 }}>{text.substring(0, 30)}...</span>
        </Tooltip>
      ) : (
        <span style={{ color: "#ccc" }}>No notes</span>
      )
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space size="small">
          {record.status === "pending" && (
            <Tooltip title="Cancel this scheduled deletion">
              <Button
                type="text"
                danger
                icon={<StopOutlined />}
                size="small"
                onClick={() => handleCancelSchedule(record.scheduleId, record.studentName)}
              />
            </Tooltip>
          )}
        </Space>
      )
    }
  ];

  const pendingCount = scheduledDeletions.filter(s => s.status === "pending").length;
  const executingCount = scheduledDeletions.filter(s => s.status === "executing").length;
  const completedCount = scheduledDeletions.filter(s => s.status === "completed").length;

  return (
    <div>
      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Pending"
              value={pendingCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Executing"
              value={executingCount}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedCount}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total"
              value={scheduledDeletions.length}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Alert */}
      {pendingCount > 0 && (
        <Alert
          message={`⏰ You have ${pendingCount} scheduled deletion(s) pending`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          closable
        />
      )}

      {/* Table */}
      <Card
        title={
          <Space>
            <CalendarOutlined />
            <span>Scheduled Deletions</span>
            <Tag>{scheduledDeletions.length}</Tag>
          </Space>
        }
        loading={loading}
      >
        {scheduledDeletions.length > 0 ? (
          <Table
            dataSource={scheduledDeletions}
            columns={columns}
            rowKey="scheduleId"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} schedules`
            }}
            scroll={{ x: 1200 }}
            size="small"
          />
        ) : (
          <Empty
            description="No scheduled deletions"
            style={{ marginTop: 32, marginBottom: 32 }}
          />
        )}
      </Card>
    </div>
  );
};

export default ScheduledDeletionsPanel;
