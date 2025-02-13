import * as React from "react";

export interface ButtonProps {
    type?: 'submit' | 'reset' | 'button';
    onClick?: () => void;
    disabled?: boolean;
    children: React.ReactNode;
    className?: string; // Добавляем это
}
