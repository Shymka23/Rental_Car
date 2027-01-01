import { z } from 'zod';

const rentalPeriodSchema = z
  .object({
    from: z.date().optional(),
    to: z.date().optional(),
  })
  .refine(
    (value) => value.from && value.to,
    {
      message: 'Please select rental period.',
      path: ['from'],
    },
  )
  .refine(
    (value) =>
      !value.from || !value.to || value.to.getTime() >= value.from.getTime(),
    {
      message: 'End date must be after start date.',
      path: ['to'],
    },
  );

export const bookingSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  rentalPeriod: rentalPeriodSchema,
  comment: z.string().optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
