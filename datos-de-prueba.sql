-- Datos de prueba para el HSI de docker-compose.yml.
-- Se corre una sola vez, sobre la base recién creada por HSI (después de que HSI terminó de arrancar).
-- El usuario admin@example.com queda como profesional de la institución, con los roles para ver
-- turnos, agendas e historia clínica, y el rol para usar la API pública.

---------- INSTITUCIÓN ----------
INSERT INTO public.address (id, city_id) VALUES (1, 1);

INSERT INTO public.institution (id, name, address_id, phone_number, email, cuit, sisa_code, timezone, dependency_id)
VALUES (1, 'Hospital de Prueba', 1, '2494000000', 'hospital@example.com', '30000000007', '10000000000001', 'America/Argentina/Buenos_Aires', 2);

-- Sector ambulatorio (sector_type_id 1) con un consultorio y el servicio Clínica médica (clinical_specialty 8).
INSERT INTO public.sector (id, institution_id, description, sector_type_id, created_by, updated_by)
VALUES (1, 1, 'Consultorios externos', 1, 1, 1);

INSERT INTO public.doctors_office (id, institution_id, description, opening_time, closing_time, sector_id, created_by, updated_by)
VALUES (1, 1, 'Consultorio 1', '00:00', '23:00', 1, 1, 1);

INSERT INTO public.clinical_specialty_sector (id, description, clinical_specialty_id, sector_id, created_by, updated_by)
VALUES (1, 'Clínica médica', 8, 1, 1, 1);

---------- PROFESIONAL (el usuario admin) ----------
INSERT INTO public.person (id, first_name, last_name, identification_type_id, identification_number, gender_id, birth_date)
VALUES (1, 'Ana', 'Médica', 1, '30000001', 1, '1980-05-10');

INSERT INTO public.person_extended (person_id, email) VALUES (1, 'admin@example.com');

INSERT INTO public.user_person (user_id, person_id) VALUES (1, 1);

INSERT INTO public.healthcare_professional (id, license_number, person_id, created_by, updated_by)
VALUES (1, '10001', 1, 1, 1);

-- Profesión Médico (professional_specialty 83), especialidad Clínica médica (clinical_specialty 128).
INSERT INTO public.professional_professions (id, healthcare_professional_id, professional_specialty_id, created_by, updated_by)
VALUES (1, 1, 83, 1, 1);

INSERT INTO public.healthcare_professional_specialty (id, clinical_specialty_id, professional_profession_id, created_by, updated_by)
VALUES (1, 128, 1, 1, 1);

-- Roles en la institución: Especialista Médico (3), Administrativo (5), Administrador agenda (9).
INSERT INTO public.user_role (user_id, role_id, institution_id, deleted, created_by, updated_by)
VALUES (1, 3, 1, false, 1, 1), (1, 5, 1, false, 1, 1), (1, 9, 1, false, 1, 1);

-- Rol global API_USERS (32): permite usar la API pública con una API key del admin (ejemplo sesion).
INSERT INTO public.user_role (user_id, role_id, institution_id, deleted, created_by, updated_by)
VALUES (1, 32, -1, false, 1, 1);

---------- PACIENTE ----------
INSERT INTO public.person (id, first_name, last_name, identification_type_id, identification_number, gender_id, birth_date)
VALUES (2, 'Juan', 'Paciente', 1, '40000001', 2, '1990-01-02');

INSERT INTO public.person_extended (person_id, phone_prefix, phone_number, email)
VALUES (2, '249', '4000001', 'paciente@example.com');

-- Tipo Permanente (patient_type 1).
INSERT INTO public.patient (id, person_id, type_id, possible_duplicate, created_by, updated_by)
VALUES (1, 2, 1, false, 1, 1);

---------- AGENDA ----------
-- Desde hace 30 días hasta dentro de un año, turnos de 15 minutos.
INSERT INTO public.diary (id, healthcare_professional_id, doctors_office_id, start_date, end_date, appointment_duration,
                          clinical_specialty_id, created_by, updated_by)
VALUES (1, 1, 1, current_date - 30, current_date + 365, 15, 128, 1, 1);

-- De lunes (1) a viernes (5), de 8 a 12, atención programada (medical_attention_type 1).
INSERT INTO public.opening_hours (id, day_week_id, "from", "to")
SELECT d, d, '08:00', '12:00' FROM generate_series(1, 5) AS d;

INSERT INTO public.diary_opening_hours (diary_id, opening_hours_id, medical_attention_type_id, overturn_count,
                                        external_appointments_allowed, protected_appointments_allowed)
SELECT 1, d, 1, 2, true, false FROM generate_series(1, 5) AS d;

---------- TURNO ----------
-- Asignado (appointment_state 1) al paciente, el próximo día hábil a las 9.
INSERT INTO public.appointment (id, date_type_id, hour, appointment_state_id, patient_id, created_by, updated_by)
SELECT 1, dia, '09:00', 1, 1, 1, 1
FROM (SELECT min(d)::date AS dia FROM generate_series(current_date, current_date + 6, '1 day') AS d
      WHERE extract(isodow FROM d) <= 5) AS proximo;

INSERT INTO public.appointment_assn (diary_id, opening_hours_id, appointment_id)
SELECT 1, extract(dow FROM date_type_id)::int, 1 FROM public.appointment WHERE id = 1;

---------- RESERVA ONLINE ----------
-- Reserva (appointment_state 6) del mismo día, a las 9:15, hecha con el DNI del paciente y todavía sin confirmar.
INSERT INTO public.booking_person (id, email, first_name, last_name, identification_number, identification_type_id,
                                   gender_id, birth_date, phone_prefix, phone_number)
VALUES (1, 'paciente@example.com', 'Juan', 'Paciente', '40000001', 1, 2, '1990-01-02', '249', '4000001');

INSERT INTO public.appointment (id, date_type_id, hour, appointment_state_id, phone_prefix, phone_number, patient_email,
                                created_by, updated_by)
SELECT 2, date_type_id, '09:15', 6, '249', '4000001', 'paciente@example.com', 1, 1 FROM public.appointment WHERE id = 1;

INSERT INTO public.appointment_assn (diary_id, opening_hours_id, appointment_id)
SELECT 1, extract(dow FROM date_type_id)::int, 2 FROM public.appointment WHERE id = 2;

INSERT INTO public.booking_appointment (uuid, booking_person_id, appointment_id)
VALUES ('00000000-0000-0000-0000-000000000001', 1, 2);

---------- SECUENCIAS ----------
SELECT setval(pg_get_serial_sequence('public.' || t, 'id'), (SELECT 1))
FROM unnest(ARRAY['address', 'institution', 'sector', 'doctors_office', 'clinical_specialty_sector', 'person',
                  'healthcare_professional', 'professional_professions', 'healthcare_professional_specialty',
                  'patient', 'diary', 'booking_person']) AS t;
SELECT setval('public.person_id_seq', 2);
SELECT setval('public.appointment_id_seq', 2);
SELECT setval('public.opening_hours_id_seq', 5);
