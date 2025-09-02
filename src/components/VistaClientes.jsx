import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { styled } from '@mui/material/styles';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import {
  Box,
  Container,
  CircularProgress,
  IconButton,
  InputAdornment,
  Modal,
  OutlinedInput,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import config from '../config';

export default function VistaClientes() {
  const [servicios, setServicios] = useState([]);
  const [estados, setEstados] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [tiposServicios, setTiposServicios] = useState([]);
  const [ordenBuscado, setOrdenBuscado] = useState('');
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Cargar datos estáticos (estados, tipos, técnicos)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [estadosResponse, tiposSResponse, tecnicosResponse] = await Promise.all([
          axios.get(`${config.apiUrl}/estadoservicio`),
          axios.get(`${config.apiUrl}/tiposervicio`),
          axios.get(`${config.apiUrl}/empleado`)
        ]);

        setEstados(estadosResponse.data);
        setTiposServicios(tiposSResponse.data);
        setTecnicos(tecnicosResponse.data);
      } catch (error) {
        console.error('Error al obtener estados, tipos o técnicos', error);
      }
    };
    fetchData();
  }, []);

  // Buscar servicios por cédula
  useEffect(() => {
    const cedula = ordenBuscado.trim();
    if (cedula.length < 3 || cedula.length > 8) {
      setServicios([]);
      return;
    }

    const fetchServicios = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${config.apiUrl}/servicio/by-cedula?cedula=${cedula}`);
        setServicios(response.data || []);
      } catch (error) {
        console.error('Error al buscar servicios por cédula', error);
        setServicios([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServicios();
  }, [ordenBuscado]);

  const mostrarDetallesServicio = (servicio) => {
    setServicioSeleccionado(servicio);
    handleOpen();
  };

  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: { backgroundColor: theme.palette.common.black, color: theme.palette.common.white },
    [`&.${tableCellClasses.body}`]: { fontSize: 14 },
  }));

  const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': { backgroundColor: theme.palette.action.hover },
    '&:last-child td, &:last-child th': { border: 0 },
  }));

  const styleModal = {
    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
    width: 600, bgcolor: 'background.paper', border: '2px solid #000', boxShadow: 24, p: 4,
  };

  return (
    <TableContainer>
      <Container>
        <Box>
          <Typography variant='h4' sx={{ mb: 1, mt: 4, textAlign: 'center' }}>Consultá tu reparación</Typography>
          <Typography variant='h4' sx={{ mb: 2, textAlign: 'center', fontSize: 15 }}>
            Consulte aquí el estado de su reparación, ingresando su número de cédula.
          </Typography>
        </Box>

      <OutlinedInput
  value={ordenBuscado}
  onChange={(e) => setOrdenBuscado(e.target.value)}
  placeholder="Ingrese cédula (solo números)"
  sx={{ mb: 0.5 }}
  fullWidth
  size="small"
  startAdornment={<InputAdornment position="start"><SearchIcon /></InputAdornment>}
/>
<Typography variant="caption" color="textSecondary" sx={{ mb: 2, display: 'block' }}>
  Formato correcto: 11111111 (sin puntos ni guiones).
</Typography>


        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && ordenBuscado && servicios.length === 0 && (
          <Typography sx={{ mt: 2, textAlign: 'center' }}>No se encontraron resultados</Typography>
        )}

        {!loading && servicios.length > 0 && (
          <Table size="small" sx={{ mb: 2 }}>
            <TableHead>
              <TableRow>
                <StyledTableCell>Número de Orden</StyledTableCell>
                <StyledTableCell>Cliente</StyledTableCell>
                <StyledTableCell>Trabajo a Realizar</StyledTableCell>
                <StyledTableCell>Fecha Recibido</StyledTableCell>
                <StyledTableCell>Técnico</StyledTableCell>
                <StyledTableCell>Tipo Servicio</StyledTableCell>
                <StyledTableCell>Estado</StyledTableCell>
                <StyledTableCell>Acciones</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {servicios.map(servicio => (
                <StyledTableRow key={servicio.NumeroOrden}>
                  <StyledTableCell>{servicio.NumeroOrden}</StyledTableCell>
                  <StyledTableCell>{servicio.CICliente}</StyledTableCell>
                  <StyledTableCell>{servicio.TrabajoARealizar}</StyledTableCell>
                  <StyledTableCell>{servicio.FechaRecibido}</StyledTableCell>
                  <StyledTableCell>{servicio.Tecnico && tecnicos.find(e => e.IdEmpleado === servicio.Tecnico)?.NombreEmpleado}</StyledTableCell>
                  <StyledTableCell>{servicio.TipoServicio && tiposServicios.find(t => t.IdTipoServicio === servicio.TipoServicio)?.NombreServicio}</StyledTableCell>
                  <StyledTableCell>{servicio.IdEstado && estados.find(e => e.IdEstado === servicio.IdEstado)?.Estado}</StyledTableCell>
                  <StyledTableCell>
                    <IconButton onClick={() => mostrarDetallesServicio(servicio)}>
                      <SearchIcon />
                    </IconButton>
                  </StyledTableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Modal open={open} onClose={handleClose}>
          <Box sx={styleModal}>
            <Typography variant="h6" component="h2" sx={{ mb: 2 }}>Detalles de la Reparación</Typography>
            {servicioSeleccionado && (
              <div>
                <TextField label='Numero de Orden' defaultValue={servicioSeleccionado.NumeroOrden} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20, mb: 2 }} />
                <TextField label='Cliente' defaultValue={servicioSeleccionado.CICliente} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />
                <TextField label='Tipo de Equipo' defaultValue={servicioSeleccionado.TipoEquipo} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20, mb: 2 }} />
                <TextField label='Modelo' defaultValue={servicioSeleccionado.Modelo} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />
                <TextField label='Trabajo a Realizar' defaultValue={servicioSeleccionado.TrabajoARealizar} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20 }} />
                <TextField label='Tipo de Servicio' defaultValue={servicioSeleccionado.TipoServicio && tiposServicios.find((t) => t.IdTipoServicio === servicioSeleccionado.TipoServicio)?.NombreServicio} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />
                <TextField label='Fecha Recibido' defaultValue={servicioSeleccionado.FechaRecibido} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20, mb: 2 }} />
                <TextField label='Fecha Finalizado' defaultValue={servicioSeleccionado.FechaFinalizado || '-'} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />
                <TextField label='Tecnico' defaultValue={servicioSeleccionado.Tecnico && tecnicos.find((e) => e.IdEmpleado === servicioSeleccionado.Tecnico)?.NombreEmpleado} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20, mb: 2 }} />
                <TextField label='Precio: $' defaultValue={servicioSeleccionado.PrecioReparacion || '-'} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mb: 2 }} />
                <TextField label='Estado' defaultValue={servicioSeleccionado.IdEstado && estados.find((e) => e.IdEstado === servicioSeleccionado.IdEstado)?.Estado} size="small" variant="standard" InputProps={{ readOnly: true }} sx={{ mr: 20, mb: 2 }} />
              </div>
            )}
          </Box>
        </Modal>
      </Container>
    </TableContainer>
  );
}
