'use client';

import { Button, ButtonProps } from '@mui/material';
import { motion } from 'framer-motion';

interface GlassButtonProps extends Omit<ButtonProps, 'component'> {
  glass?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  glass = true,
  ...props
}) => {
  const MotionButton = motion(Button);

  return (
    <MotionButton
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      {...props}
    >
      {children}
    </MotionButton>
  );
};
