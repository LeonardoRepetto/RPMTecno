import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button, Container, TextField, Typography, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel } from '@mui/material';
import config from '../config';

export default function FormularioCliente() {
  const [clientes, setClientes] = useState([]);
  const [errorClienteExistente, setErrorClienteExistente] = useState(false);
  const [errorCI, setErrorCI] = useState(false);
  const [ciBuscado, setCIBuscado] = useState('');
  const [editando, setEditando] = useState(true);

  const [tipoCliente, setTipoCliente] = useState('persona'); 

  const [formData, setFormData] = useState({
    CI: '',
    RUT: '', 
    RazonSocial: '', 
    Nombre: '',
    Apellido: '',
    Telefono: '',
    Mail: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${config.apiUrl}/cliente`);
        setClientes(response.data);
      } catch (error) {
        console.error('Error al obtener la lista de clientes', error);
      }
    };

    fetchData();
  }, []);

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
    setCIBuscado(value);
  };

  const handleBlurNumeroCI = () => {
    let estaPresente = false;

    clientes.forEach((cliente) => {
      if (cliente.CI.toString() === ciBuscado.toString()) {
        estaPresente = true;
      }
    });

    setErrorClienteExistente(estaPresente);
    setEditando(estaPresente);
  };

  const handleTipoClienteChange = (e) => {
    setTipoCliente(e.target.value); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { CI, Nombre, Apellido, Telefono, Mail, RUT, RazonSocial } = formData;

    if (CI.length !== 7 && CI.length !== 8) {
      setErrorCI(true);
      return;
    }

    try {
      const clienteData = {
        CI,
        RUT,
        RazonSocial,
        Nombre,
        Apellido,
        Telefono,
        Mail,
      };

      if (tipoCliente === 'empresa') {
        clienteData.RUT = RUT;
        clienteData.RazonSocial = RazonSocial;
      }

      const response = await axios.post(`${config.apiUrl}/cliente`, clienteData);
      console.log('Cliente registrado correctamente.');
      window.location.href = '/clientes';
    } catch (error) {
      console.error('Error al registrar el cliente:', error);
    }
  };

  return (
    <Container sx={{ mt: 5 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>Formulario de Cliente</Typography>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <TextField
            label="Cédula"
            name="CI"
            value={formData.CI}
            onChange={handleInputChange}
            onBlur={handleBlurNumeroCI}
            helperText={errorClienteExistente
              ? 'El cliente ya está registrado'
              : errorCI
              ? 'Formato de cédula incorrecto'
              : ''}
            error={errorClienteExistente || errorCI}
            required
            fullWidth
          />
        </div>
        <div className="form-group">
          <TextField
            label="Nombre"
            name="Nombre"
            value={formData.Nombre}
            onChange={handleInputChange}
            disabled={editando}
            required
            fullWidth
          />
        </div>
        <div className="form-group">
          <TextField
            label="Apellido"
            name="Apellido"
            value={formData.Apellido}
            onChange={handleInputChange}
            disabled={editando}
            required
            fullWidth
          />
        </div>
        <div className="form-group">
          <TextField
            label="Teléfono"
            name="Telefono"
            value={formData.Telefono}
            onChange={handleInputChange}
            disabled={editando}
            helperText="Debe ingresar el código de area y el número sin el 0. Ej: 59897258968"
            required
            fullWidth
          />
        </div>
        <div className="form-group">
          <TextField
            label="Correo electrónico"
            type="mail"
            name="Mail"
            value={formData.Mail}
            onChange={handleInputChange}
            disabled={editando}
            required
            fullWidth
          />
        </div>

        {/* Selección de tipo de cliente */}
        <div className="form-group">
          <FormControl component="fieldset">
            <FormLabel component="legend">Tipo de Cliente</FormLabel>
            <RadioGroup
              row
              value={tipoCliente}
              onChange={handleTipoClienteChange}
            >
              <FormControlLabel value="persona" control={<Radio />} label="Persona Física" />
              <FormControlLabel value="empresa" control={<Radio />} label="Empresa" />
            </RadioGroup>
          </FormControl>
        </div>

        {tipoCliente === 'empresa' && (
          <>
            <div className="form-group">
              <TextField
                label="RUT"
                name="RUT"
                value={formData.RUT}
                onChange={handleInputChange}
                inputProps={{ maxLength: 12 }} 
                fullWidth
              />
            </div>
            <div className="form-group">
              <TextField
                label="Razón Social"
                name="RazonSocial"
                value={formData.RazonSocial}
                onChange={handleInputChange}
                fullWidth
              />
            </div>
          </>
        )}

        <Button variant="contained" type="submit" disabled={editando}>Crear</Button>
      </form>
    </Container>
  );
}
