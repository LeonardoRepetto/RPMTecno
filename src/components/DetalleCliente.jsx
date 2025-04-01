import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Button, Container, Grid, MenuItem, TextField, Typography, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel } from '@mui/material';
import config from '../config';

export default function DetalleCliente() {
  const { CI } = useParams();
  const [detalleCliente, setDetalleCliente] = useState(null);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({
    CI: '',
    Nombre: '',
    Apellido: '',
    Telefono: '',
    Mail: '',
    RUT: '', 
    RazonSocial: '', 
  });
  const [tipoCliente, setTipoCliente] = useState('persona');
  
  useEffect(() => {
    const fetchDetalleCliente = async () => {
      try {
        const response = await axios.get(`${config.apiUrl}/cliente/${CI}`);
        setDetalleCliente(response.data);
        setFormData(response.data);  // Poblamos el formulario con los datos del cliente
      } catch (error) {
        console.error('Error al obtener los detalles del cliente', error);
      }
    };

    if (CI) {
      fetchDetalleCliente();
    }
  }, [CI]);

  useEffect(() => {
    // Determinar si es persona o empresa basado en RUT y RazonSocial
    if (formData.RUT && formData.RazonSocial) {
      setTipoCliente('empresa');
    } else {
      setTipoCliente('persona');
    }
  }, [formData.RUT, formData.RazonSocial]); // Ejecutar cada vez que RUT o RazonSocial cambien

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'RUT') {
      const onlyNumbers = value.replace(/\D/g, ''); // Eliminar cualquier carácter que no sea un número
      if (onlyNumbers.length <= 12) {
        setFormData({ ...formData, [name]: onlyNumbers });
      }
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleTipoClienteChange = (e) => {
    setTipoCliente(e.target.value);
  };

  const handleEditarClick = () => {
    setEditando(true);
  };

  const handleGuardarClick = async () => {
    try {
      await axios.put(`${config.apiUrl}/cliente/ActualizarDetalles/${CI}`, formData);
      setEditando(false);
      window.location.href = '/clientes';
      console.log('Cliente actualizado correctamente');
      window.alert('Cliente actualizado correctamente');
    } catch (error) {
      console.error('Error al actualizar los detalles del cliente', error);
    }
  };

  return (
    <>
      {detalleCliente ? (
        <Container>
          <Typography variant='h4' sx={{ mb: 2 }}>Detalles del Cliente</Typography>
          <form>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Cédula"
                  name="CI"
                  value={formData.CI}
                  onChange={handleInputChange}
                  disabled={true}
                  sx={{ mb: 2 }}
                  fullWidth
                />

                <TextField
                  label="Nombre"
                  name="Nombre"
                  value={formData.Nombre}
                  onChange={handleInputChange}
                  disabled={!editando}
                  sx={{ mb: 2 }}
                  fullWidth
                />

                <TextField
                  label="Apellido"
                  name="Apellido"
                  value={formData.Apellido}
                  onChange={handleInputChange}
                  disabled={!editando}
                  sx={{ mb: 2 }}
                  fullWidth
                />

                <TextField
                  label="Teléfono"
                  name="Telefono"
                  value={formData.Telefono}
                  onChange={handleInputChange}
                  disabled={!editando}
                  sx={{ mb: 2 }}
                  fullWidth
                />

              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  name="Mail"
                  value={formData.Mail}
                  onChange={handleInputChange}
                  disabled={!editando}
                  sx={{ mb: 2 }}
                  fullWidth
                />

                {tipoCliente === 'empresa' && (
                  <>
                    <TextField
                      label="RUT"
                      name="RUT"
                      value={formData.RUT}
                      onChange={handleInputChange}
                      disabled={!editando}
                      sx={{ mb: 2 }}
                      fullWidth
                    />

                    <TextField
                      label="Razón Social"
                      name="RazonSocial"
                      value={formData.RazonSocial}
                      onChange={handleInputChange}
                      disabled={!editando}
                      sx={{ mb: 2 }}
                      fullWidth
                    />
                  </>
                )}

                <FormControl component="fieldset">
                  <FormLabel component="legend">Tipo de Cliente</FormLabel>
                  <RadioGroup
                    row
                    name="tipoCliente"
                    value={tipoCliente}
                    onChange={handleTipoClienteChange}
                  >
                    <FormControlLabel value="persona" control={<Radio />} label="Persona" disabled={!editando} />
                    <FormControlLabel value="empresa" control={<Radio />} label="Empresa" disabled={!editando} />
                  </RadioGroup>
                </FormControl>
              </Grid>
            </Grid>

            {editando ? (
              <Button variant="contained" onClick={handleGuardarClick}>
                Guardar
              </Button>
            ) : (
              <Button variant="contained" onClick={handleEditarClick}>
                Editar
              </Button>
            )}
          </form>
        </Container>
      ) : (
        <p>Cargando detalles del cliente...</p>
      )}
    </>
  );
}
