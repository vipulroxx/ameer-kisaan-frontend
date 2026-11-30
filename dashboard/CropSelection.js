import React, { useState } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { FaSeedling, FaAppleAlt, FaCarrot, FaTree, FaPepperHot, FaOilCan } from 'react-icons/fa';
import CropDetails from '../risk_management/CropDetails.js';
import InfoDialog from './InfoDialog';
import { Dialog, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { motion } from 'framer-motion';
import PhotoViewer from '../risk_management/PhotoViewer.js';

const crops = [
  { name: 'Vegetables', icon: <FaCarrot />, color: '#FF9800', description: ['Tomatoes', 'Onions', 'Carrots'] },
  { name: 'Fruits', icon: <FaAppleAlt />, color: '#F44336', description: ['Apples', 'Bananas', 'Mangoes'] },
  { name: 'Grains', icon: <FaSeedling />, color: '#8BC34A', description: ['Wheat', 'Rice', 'Maize'] },
  { name: 'Legumes', icon: <FaSeedling />, color: '#FFC107', description: ['Lentils', 'Chickpeas', 'Peas'] },
  { name: 'Herbs', icon: <FaTree />, color: '#4CAF50', description: ['Basil', 'Mint', 'Cilantro'] },
  { name: 'Root Crops', icon: <FaCarrot />, color: '#FF5722', description: ['Potatoes', 'Sweet Potatoes'] },
  { name: 'Spices', icon: <FaPepperHot />, color: '#FFEB3B', description: ['Chili', 'Turmeric'] },
  { name: 'Oilseeds', icon: <FaOilCan />, color: '#795548', description: ['Sunflower Seeds', 'Mustard Seeds'] },
];

const CropSelection = () => {
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(true);

  const handleCategorySelect = (category) => {
    setSelectedCrop(category);
    setModalOpen(true);
  };

  const handleClose = () => {
    setSelectedCrop(null);
    setModalOpen(false);
  };

  const handleInfoDialogClose = () => {
    setInfoDialogOpen(false);
  };

  const tutorialSteps = [
    "Select a crop category from the list.",
    "Click on the specific crop to see its details.",
    "Follow the care instructions provided for successful harvesting."
  ];

  const videoUrl = "https://www.youtube.com/embed/example";

  return (
    <div>
      {/* Info Dialog */}
      <InfoDialog 
        open={infoDialogOpen} 
        onClose={handleInfoDialogClose} 
        title="Welcome to Crop Selection!" 
        steps={tutorialSteps} 
        videoUrl={videoUrl}
      />

      <Box sx={{ padding: { xs: 0, sm: 2 } }}>
        <Typography variant="h5" gutterBottom>Categories:</Typography>
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          {crops.map((category) => (
            <Grid item xs={6} sm={4} md={3} key={category.name}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <Paper
                  onClick={() => handleCategorySelect(category.name)}
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    padding: '16px 8px',
                    backgroundColor: category.color,
                    height: '100%',
                    overflow: 'hidden', // Prevent overflow
                    wordWrap: 'break-word', // Ensure text wraps
                  }}
                  elevation={3}
                >
                  <div style={{ fontSize: '40px', marginBottom: '8px' }}>{category.icon}</div>
                  <Typography variant="h6" style={{ fontSize: '1rem' }}>{category.name}</Typography>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Show CropDetails in a modal when a category is selected */}
      <Dialog open={modalOpen} onClose={handleClose} fullWidth maxWidth="lg">
        <Box sx={{ p: { xs: 1, sm: 2.5 } }}>
          <Box display="flex" justifyContent="flex-end">
            <IconButton onClick={handleClose} aria-label="Close">
              <CloseIcon />
            </IconButton>
          </Box>
          {selectedCrop && <CropDetails crop={selectedCrop} onClose={handleClose} />}
        </Box>
      </Dialog>
    </div>
  );
};

export default CropSelection;
