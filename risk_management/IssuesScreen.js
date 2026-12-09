import React, { useState } from 'react';
import { Box } from '@mui/material';
import IssueReports from './IssueReports';
import RiskGuide from './RiskGuide';

// Report form on top, the "what to do" guide below. Choosing "Report this" in the
// guide pre-fills the form; "Ask Kisaan AI" hands the question to the assistant.
const IssuesScreen = ({ onAsk }) => {
  const [prefill, setPrefill] = useState(null);
  return (
    <>
      <IssueReports prefill={prefill} />
      <Box mt={4}>
        <RiskGuide onReport={(category) => setPrefill({ category, at: Date.now() })} onAsk={onAsk} />
      </Box>
    </>
  );
};

export default IssuesScreen;
