import * as React from "react";

export interface ButtonProps {
    type?: 'submit' | 'reset' | 'button';
    onClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    disabled?: boolean;
    children: React.ReactNode;
    className?: string; // Добавляем это
}
