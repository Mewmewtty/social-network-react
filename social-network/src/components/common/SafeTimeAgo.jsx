import React from "react";
import ReactTimeAgo from "react-time-ago";

export default function SafeTimeAgo({ value, ...props }) {
  const ms =
    typeof value === "number"
      ? value
      : value instanceof Date
      ? value.getTime()
      : typeof value === "string"
      ? Date.parse(value)
      : NaN;

  if (!Number.isFinite(ms)) return <span>—</span>;
  return <ReactTimeAgo date={ms} {...props} />;
}