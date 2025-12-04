import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Alert,
  MenuItem,
} from "@mui/material";
import axios from "axios";

function App() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [pad, setPad] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const f = parseInt(from, 10);
    const t = parseInt(to, 10);
    if (!Number.isInteger(f) || !Number.isInteger(t) || f <= 0 || t < f) {
      setError("Please enter a valid range (To ≥ From, both positive numbers).");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        "http://192.168.137.1:4000/generate",
        { from: f, to: t, pad },
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `GatePass_${f}_to_${t}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setSuccess(`PDF generated successfully for range ${f}–${t}.`);
    } catch (err) {
      console.error(err);
      setError("Failed to generate PDF. Please check the server connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 6 }}>
      <Card
        elevation={6}
        sx={{
          borderRadius: 4,
          background: "linear-gradient(145deg, #f9f9f9, #ffffff)",
          p: 2,
        }}
      >
        <CardContent>
          <Typography
            variant="h5"
            fontWeight="bold"
            textAlign="center"
            gutterBottom
          >
            🧾 Gate Pass PDF Generator
          </Typography>

          <Typography
            variant="body2"
            textAlign="center"
            color="text.secondary"
            mb={3}
          >
            Enter the serial number range to generate gate passes (two per page)
          </Typography>

          <Box component="form" onSubmit={handleGenerate}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="From"
                  variant="outlined"
                  type="number"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="To"
                  variant="outlined"
                  type="number"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Serial Padding (Digits)"
                  value={pad}
                  onChange={(e) => setPad(e.target.value)}
                >
                  {[2, 3, 4, 5].map((n) => (
                    <MenuItem key={n} value={n}>
                      {n} digits (e.g. {String(1).padStart(n, "0")})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} textAlign="center" mt={2}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{
                    borderRadius: 3,
                    px: 4,
                    py: 1,
                    textTransform: "none",
                    background:
                      "linear-gradient(90deg, #1976d2 0%, #2196f3 100%)",
                  }}
                >
                  {loading ? (
                    <CircularProgress size={24} sx={{ color: "white" }} />
                  ) : (
                    "Generate PDF"
                  )}
                </Button>
              </Grid>
            </Grid>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 3 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mt: 3 }}>
              {success}
            </Alert>
          )}

          <Typography
            variant="body2"
            textAlign="center"
            mt={4}
            color="text.secondary"
          >
            {/* Make sure your backend server is running at{" "}
            <b>http://localhost:4000</b> */}
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}

export default App;

