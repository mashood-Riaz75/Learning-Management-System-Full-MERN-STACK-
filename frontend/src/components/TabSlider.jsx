import React, { useState } from "react";
import { Button } from "antd";
import { UserOutlined, TeamOutlined } from "@ant-design/icons";
import "../styles/TabSlider.css";

export default function TabSlider({ onTabChange }) {
  const [activeTab, setActiveTab] = useState("students");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  return (
    <div className="tab-slider-container">
      <div className="tab-slider">
        <button
          className={`tab-button ${activeTab === "students" ? "active" : ""}`}
          onClick={() => handleTabChange("students")}
          title="View Students"
        >
          <UserOutlined style={{ fontSize: "24px" }} />
          <span>Students</span>
        </button>
        <button
          className={`tab-button ${activeTab === "teachers" ? "active" : ""}`}
          onClick={() => handleTabChange("teachers")}
          title="View Teachers"
        >
          <TeamOutlined style={{ fontSize: "24px" }} />
          <span>Teachers</span>
        </button>
      </div>
    </div>
  );
}
