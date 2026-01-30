import React, { useState } from "react";
import {
  Modal,
  Form,
  Select,
  TimePicker,
  Input,
  Button,
  Space,
  Card,
  Tag,
  Row,
  Col,
  Alert,
  Divider
} from "antd";
import { CalendarOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const ScheduleDeleteModal = ({
  visible,
  loading,
  selectedCount,
  onSchedule,
  onCancel,
  studentsForSchedule
}) => {
  const [form] = Form.useForm();
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedTime, setSelectedTime] = useState(dayjs("08:00:00", "HH:mm:ss"));
  const [notes, setNotes] = useState("");

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  const handleSchedule = () => {
    if (!selectedDay || !selectedTime) {
      alert("Please select both day and time");
      return;
    }

    const timeString = selectedTime.format("HH:mm:ss");
    
    onSchedule({
      day: selectedDay,
      time: timeString,
      note: notes
    });

    // Reset form
    setSelectedDay("Monday");
    setSelectedTime(dayjs("08:00:00", "HH:mm:ss"));
    setNotes("");
  };

  const handleCancel = () => {
    setSelectedDay("Monday");
    setSelectedTime(dayjs("08:00:00", "HH:mm:ss"));
    setNotes("");
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CalendarOutlined style={{ fontSize: 20, color: "#1890ff" }} />
          Schedule Student Deletion
        </div>
      }
      visible={visible}
      onOk={handleSchedule}
      onCancel={handleCancel}
      confirmLoading={loading}
      width={600}
      centered
      okText="Schedule Deletion"
      okType="danger"
    >
      <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
        {/* Alert */}
        <Alert
          message={`You are scheduling deletion for ${selectedCount} student(s)`}
          type="warning"
          icon={<ExclamationCircleOutlined />}
          showIcon
          style={{ marginBottom: 16 }}
        />

        {/* Current Time Info */}
        <Card size="small" style={{ marginBottom: 16, backgroundColor: "#f5f5f5" }}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <div style={{ fontSize: 12, color: "#666" }}>Current Date & Time</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>
                {dayjs().format("dddd, MMMM D, YYYY")}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {dayjs().format("HH:mm:ss")}
              </div>
            </Col>
            <Col xs={24} sm={12}>
              <div style={{ fontSize: 12, color: "#666" }}>Scheduled For</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>
                <Tag color="blue">{selectedDay}</Tag>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                <Tag color="green">{selectedTime.format("HH:mm:ss")}</Tag>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Day Selection */}
        <Form.Item label="Select Day for Deletion" required>
          <Select
            placeholder="Choose a day"
            value={selectedDay}
            onChange={setSelectedDay}
            options={days.map(day => ({
              label: day,
              value: day
            }))}
            size="large"
            style={{ borderRadius: 4 }}
          />
        </Form.Item>

        {/* Time Selection */}
        <Form.Item label="Select Time for Deletion" required>
          <TimePicker
            value={selectedTime}
            onChange={setSelectedTime}
            format="HH:mm:ss"
            use12Hours={false}
            size="large"
            style={{ width: "100%" }}
            placeholder="Select time"
          />
        </Form.Item>

        <Form.Item label="Additional Notes (Optional)">
          <Input.TextArea
            placeholder="Add notes or reason for deletion..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={200}
          />
        </Form.Item>

        <Divider />

        {/* Preview */}
        <Card size="small" title="Deletion Preview" style={{ backgroundColor: "#fafafa" }}>
          <Space direction="vertical" style={{ width: "100%" }}>
            <div>
              <strong>Number of Students:</strong> {selectedCount}
            </div>
            <div>
              <strong>Scheduled Day:</strong> <Tag>{selectedDay}</Tag>
            </div>
            <div>
              <strong>Scheduled Time:</strong> <Tag color="cyan">{selectedTime.format("HH:mm:ss")}</Tag>
            </div>
            {notes && (
              <div>
                <strong>Notes:</strong> {notes}
              </div>
            )}
            <Alert
              message="The selected students will be permanently deleted on the scheduled date and time"
              type="error"
              style={{ marginTop: 8 }}
            />
          </Space>
        </Card>
      </Form>
    </Modal>
  );
};

export default ScheduleDeleteModal;
