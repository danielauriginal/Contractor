'use client';

import { Card, CardProps } from '@mui/material';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps extends Omit<CardProps, 'component'> {
  children: ReactNode;
  hover?: boolean;
  intensity?: 'subtle' | 'normal' | 'elevated';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  hover = true,
  intensity = 'normal',
  ...props
}) => {
  const MotionCard = motion(Card);

  const elevation = intensity === 'subtle' ? 1 : intensity === 'elevated' ? 3 : 2;

  return (
    <MotionCard
      whileHover={hover ? { y: -4, scale: 1.01 } : {}}
      transition={{ duration: 0.2 }}
      elevation={elevation}
      {...props}
    >
      {children}
    </MotionCard>
  );
};
