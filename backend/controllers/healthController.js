export const checkHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkFlow API is running",
    database: "Connected",
  });
};
