import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../theme';
import InventoryManagement from '../ecommerce/InventoryManagement';
import { inventoryApi } from '../services/api';

jest.mock('../services/api', () => ({ inventoryApi: { list: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() } }));

const ITEMS = [{
  id: '1', productName: 'Basmati Rice', variety: 'Pusa 1121', quantity: 20, price: 3500,
  harvestDate: '2026-10-01', qualityGrade: 'A', packagingType: 'Jute bag', updatedAt: '2026-11-01',
}];

// MUI's useMediaQuery reads window.matchMedia; emulate a phone or a desktop.
function setWidth(px) {
  window.matchMedia = (query) => {
    const max = /max-width:\s*([\d.]+)px/.exec(query);
    const min = /min-width:\s*([\d.]+)px/.exec(query);
    const matches = (!max || px <= Number(max[1])) && (!min || px >= Number(min[1]));
    return { matches, media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} };
  };
}

beforeEach(() => inventoryApi.list.mockResolvedValue(ITEMS));

const renderInventory = () => render(<ThemeProvider theme={theme}><InventoryManagement /></ThemeProvider>);

it('shows a table on wide screens', async () => {
  setWidth(1280);
  renderInventory();
  expect(await screen.findByText('Basmati Rice')).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
});

it('shows cards instead of a table on phones', async () => {
  setWidth(360);
  renderInventory();
  expect(await screen.findByText('Basmati Rice')).toBeInTheDocument();
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.getByText('Jute bag')).toBeInTheDocument();
  expect(screen.getByLabelText('Edit')).toBeInTheDocument();
});

it('explains the empty state', async () => {
  setWidth(1280);
  inventoryApi.list.mockResolvedValue([]);
  renderInventory();
  expect(await screen.findByText(/No items yet/)).toBeInTheDocument();
});
