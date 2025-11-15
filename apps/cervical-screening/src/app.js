const express = require('express');
const morgan = require('morgan');
const Joi = require('joi');
const { v4: uuid } = require('uuid');

const { readStore, writeStore } = require('./data/store');

const app = express();
app.use(express.json());
app.use(morgan('dev'));

function getStore() {
  return readStore();
}

function saveStore(data) {
  writeStore(data);
}

const patientSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  dateOfBirth: Joi.date().iso().required(),
  contact: Joi.object({
    phone: Joi.string().pattern(/^[0-9+\-\s]{6,20}$/).required(),
    email: Joi.string().email().allow('', null)
  }).required(),
  riskFactors: Joi.array().items(Joi.string().valid(
    'hpv_positive',
    'immunocompromised',
    'previous_cin2_plus',
    'smoker',
    'age_over_30'
  )).default([])
});

const examSchema = Joi.object({
  patientId: Joi.string().uuid().required(),
  date: Joi.date().iso().required(),
  screeningType: Joi.string().valid('pap_smear', 'hpv_test', 'co_test').required(),
  cytologyResult: Joi.string().valid(
    'negative',
    'asc_us',
    'lsil',
    'hsil',
    'agc',
    'scc'
  ).required(),
  hpvResult: Joi.string().valid('positive', 'negative', 'not_done').required(),
  notes: Joi.string().max(2000).allow('', null),
  recommendedAction: Joi.string().valid(
    'routine_screening',
    'repeat_12_months',
    'colposcopy',
    'biopsy'
  ).required()
});

const appointmentSchema = Joi.object({
  patientId: Joi.string().uuid().required(),
  examId: Joi.string().uuid().required(),
  scheduledFor: Joi.date().iso().required(),
  location: Joi.string().max(200).required(),
  reason: Joi.string().valid('initial_assessment', 'follow_up', 'biopsy').required(),
  notes: Joi.string().max(2000).allow('', null)
});

const appointmentUpdateSchema = Joi.object({
  status: Joi.string().valid('scheduled', 'completed', 'cancelled').required(),
  findings: Joi.string().max(2000).allow('', null),
  biopsyTaken: Joi.boolean(),
  histology: Joi.string().max(2000).allow('', null)
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/patients', (req, res) => {
  const { error, value } = patientSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ message: 'Invalid patient payload', details: error.details });
  }

  const data = getStore();
  const patient = { id: uuid(), ...value, createdAt: new Date().toISOString() };
  data.patients.push(patient);
  saveStore(data);

  res.status(201).json(patient);
});

app.get('/patients', (req, res) => {
  const data = getStore();
  const { riskFactor } = req.query;
  const patients = riskFactor
    ? data.patients.filter((patient) => patient.riskFactors.includes(riskFactor))
    : data.patients;

  res.json(patients);
});

app.post('/exams', (req, res) => {
  const { error, value } = examSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ message: 'Invalid exam payload', details: error.details });
  }

  const data = getStore();
  const patientExists = data.patients.some((patient) => patient.id === value.patientId);
  if (!patientExists) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  const exam = { id: uuid(), ...value, createdAt: new Date().toISOString() };
  data.exams.push(exam);
  saveStore(data);

  res.status(201).json(exam);
});

app.get('/exams', (req, res) => {
  const data = getStore();
  const { patientId } = req.query;
  const exams = patientId
    ? data.exams.filter((exam) => exam.patientId === patientId)
    : data.exams;
  res.json(exams);
});

app.post('/appointments', (req, res) => {
  const { error, value } = appointmentSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ message: 'Invalid appointment payload', details: error.details });
  }

  const data = getStore();
  const patientExists = data.patients.some((patient) => patient.id === value.patientId);
  const examExists = data.exams.some((exam) => exam.id === value.examId);

  if (!patientExists || !examExists) {
    return res.status(404).json({ message: 'Patient or exam not found' });
  }

  const appointment = {
    id: uuid(),
    status: 'scheduled',
    ...value,
    createdAt: new Date().toISOString()
  };
  data.appointments.push(appointment);
  saveStore(data);

  res.status(201).json(appointment);
});

app.patch('/appointments/:id', (req, res) => {
  const { error, value } = appointmentUpdateSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ message: 'Invalid appointment update', details: error.details });
  }

  const data = getStore();
  const appointment = data.appointments.find((item) => item.id === req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  Object.assign(appointment, value, { updatedAt: new Date().toISOString() });
  saveStore(data);

  res.json(appointment);
});

module.exports = app;
