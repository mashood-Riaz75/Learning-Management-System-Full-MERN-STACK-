import "../styles/loader.css";

export default function Loader({ size = "md" }) {
  return <div className={`spinner spinner-${size}`}></div>;
}
