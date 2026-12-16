import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {}

  render() {
    if (this.state.hasError) {
      return (
        <div className="gs-shell" style={{ padding: 24, justifyContent: "center" }}>
          <div className="gs-card" style={{ textAlign: "center", padding: 24 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Đã xảy ra sự cố hiển thị</h2>
            <p style={{ margin: "0 0 16px", color: "#646A82", fontSize: 14 }}>
              Ứng dụng gặp lỗi bất ngờ. Bạn có thể tải lại màn hình để tiếp tục học.
            </p>
            <button
              type="button"
              className="gs-btn-primary"
              onClick={() => this.setState({ hasError: false })}
            >
              Tải lại ứng dụng
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
