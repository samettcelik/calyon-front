import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Box, TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert } from "@mui/material";

// define the endpoint here so it's easier to change later for prod
const API_URL_LOCAL = "http://127.0.0.1:8000/api/calculate/";

export default function App() {

  const [ tEvap, setTEvap ] = useState('35.0');
  var [ tCond, setTCond ] = useState("72.0"); 
  
  const [ mainData, setMainData ] = useState(null);
  let [ isWorking, setIsWorking ] = useState(false);
  
  const [ uiError, setUiError ] = useState("");
  
  var [ records, setRecords ] = useState([
    { id: 1, te: -5.0, tc: 35.0, p1: 3.55, p2: 13.51, time: "14:22:10" }
  ]);

  useEffect(() => {
     // did mount
     // console.log("mounted app");
  }, []);

  const fireRequest = async (evt) => {
    if(evt) { evt.preventDefault(); }

    var e_val = parseFloat(tEvap);
    let c_val = Number(tCond); // using Number() here just in case

    // validation logic (checking both just to be sure)
    if (e_val > c_val || e_val === c_val) {
        setUiError('Evap temp cannot be greater or equal to Cond temp. Fix it.');
        return;
    }

    setIsWorking(true);
    setUiError(''); 

    try {
      // let body = { te_c: e_val, tc_c: c_val };
      
      const res = await axios.post(API_URL_LOCAL, {
        te_c: e_val,
        tc_c: c_val
      });
      
      let parsedResults = res.data.results;
      setMainData(parsedResults);
      
      const dt = new Date();
      let hr = dt.getHours();
      let mn = dt.getMinutes();
      let sc = dt.getSeconds();
      
      // add zero manually if less than 10 (old school way)
      if(mn < 10) { mn = "0" + mn; }
      if(sc < 10) { sc = "0" + sc; }

      let theTime = hr + ":" + mn + ":" + sc;
      
      let oldRecs = [...records];
      
      let row = {
        id: oldRecs.length + 1,
        te: tEvap,
        tc: tCond,
        p1: parsedResults.evaporation_pressure_bar,
        p2: parsedResults.condensing_pressure_bar,
        time: theTime
      };

      // put it at the top of the array
      oldRecs.unshift(row); 
      setRecords(oldRecs);

    } catch (error) {
      console.log("api failed :(", error);
      setUiError("Network err. Backend might be down at the moment.");
    } 
    
    setIsWorking(false);
  }

  function doReset() {
    setTEvap("35.0");
    setTCond("72.0");
    setMainData(null);
    setUiError("");
  }

  return (
    // MAIN CONTAINER: Changed from black to white, text to dark gray
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', color:'#24292f', padding: "20px", fontFamily: 'Arial, sans-serif' }}>
      
      {/* HEADER: Darker blue for light mode visibility */}
      <h2 style={{ color: "#0969da", marginTop: 0, marginBottom: "8px" }}>
        CALYON Compressor Tool
      </h2>
      <span style={{ color: "#57606a", fontSize: "14px" }}>Ammonia (R-717) Calculator</span>

      <br/>
      <br/>

      <Box sx={{ display: 'flex', gap: "15px", marginBottom: "25px", flexWrap: 'wrap' }}>

        {/* INPUTS: Removed dark bg overrides, added standard background */}
        <TextField 
          size="small" 
          label="Te (°C)" 
          value={tEvap} 
          onChange={ function(e) { setTEvap(e.target.value) } } 
          sx={{ bgcolor: "white" }} 
        />
        <TextField 
          size="small" 
          label="Tc (°C)" 
          value={tCond} 
          onChange={ function(e) { setTCond(e.target.value) } } 
          sx={{ bgcolor: "white" }} 
        />
        
        <Button variant="contained" onClick={fireRequest} disabled={isWorking === true} 
        style={{ backgroundColor: "#0969da", height: 40 }}>
          {isWorking ? "Loading..." : "Calculate"}
        </Button>
        
        <Button onClick={doReset} style={{ color: "#57606a" }}>Reset</Button>
      </Box>

      {uiError.length > 0 ? (
        <Alert severity="error" style={{ marginBottom: 25, maxWidth: "600px" }}>{uiError}</Alert>
      ) : null}

      <div style={{ display: 'flex', gap: "12px", flexWrap: "wrap", paddingBottom: "30px" }}>
        
        {/* CARDS: Changed bg to light gray (#f6f8fa), border to light gray (#d0d7de), and text colors for contrast */}
        <div style={{ padding: 18, backgroundColor: "#f6f8fa", minWidth: 160, flex: 1, border: "1px solid #d0d7de", borderRadius: 8 }}>
          <div style={{ color: "#57606a", fontSize: "12px", textTransform: "uppercase" }}>Evaporation P1</div>
          <div style={{ color: "#0969da", fontSize: "28px", fontWeight: "600", marginTop: "10px" }}>
            {mainData != null ? mainData.evaporation_pressure_bar : "—"} <span style={{fontSize: 14, color: "#6e7781", fontWeight: "400"}}>bar</span>
          </div>
        </div>

        <div style={{ padding: 18, backgroundColor: "#f6f8fa", minWidth: 160, flex: 1, border: "1px solid #d0d7de", borderRadius: 8 }}>
          <div style={{ color: "#57606a", fontSize: "12px", textTransform: "uppercase" }}>Condensing P2</div>
          <div style={{ color: "#cf222e", fontSize: "28px", fontWeight: "600", marginTop: "10px" }}>
            {mainData != null ? mainData.condensing_pressure_bar : "—"} <span style={{fontSize: 14, color: "#6e7781", fontWeight: "400"}}>bar</span>
          </div>
        </div>

        <div style={{ padding: 18, backgroundColor: "#f6f8fa", minWidth: 160, flex: 1, border: "1px solid #d0d7de", borderRadius: 8 }}>
          <div style={{ color: "#57606a", fontSize: "12px", textTransform: "uppercase" }}>Ratio</div>
          <div style={{ color: "#9a6700", fontSize: "28px", fontWeight: "600", marginTop: "10px" }}>
            {mainData != null ? (mainData.condensing_pressure_bar / mainData.evaporation_pressure_bar).toFixed(2) : "—"}
          </div>
        </div>

      </div>

      {/* TABLE SECTION: Light bg, standard text colors */}
      <div style={{ padding: 20, backgroundColor: "#ffffff", border: "1px solid #d0d7de", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.12)" }}>
        <h3 style={{ margin: "0 0 15px 0", color: "#24292f", fontWeight: 500 }}>Previous Calculations</h3>

        <TableContainer>
          <Table size="small" style={{ minWidth: 400 }}>
            <TableHead>
              <TableRow>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>ID</TableCell>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>Te</TableCell>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>Tc</TableCell>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>P1</TableCell>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>P2</TableCell>
                <TableCell style={{color: "#57606a", borderBottom: "1px solid #d0d7de", fontWeight: "bold"}}>Time</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map(function(itemRow, idx) {
                return (
                  <TableRow key={idx} hover>
                    <TableCell style={{color: "#57606a", borderBottom: "1px solid #eaeef2"}}>{itemRow.id}</TableCell>
                    <TableCell style={{color: "#24292f", borderBottom: "1px solid #eaeef2"}}>{itemRow.te}</TableCell>
                    <TableCell style={{color: "#24292f", borderBottom: "1px solid #eaeef2"}}>{itemRow.tc}</TableCell>
                    <TableCell style={{color: "#0969da", borderBottom: "1px solid #eaeef2"}}>{itemRow.p1}</TableCell>
                    <TableCell style={{color: "#cf222e", borderBottom: "1px solid #eaeef2"}}>{itemRow.p2}</TableCell>
                    <TableCell style={{color: "#6e7781", borderBottom: "1px solid #eaeef2", fontSize: "12px"}}>{itemRow.time}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
        
      </div>
    </div>
  );
}