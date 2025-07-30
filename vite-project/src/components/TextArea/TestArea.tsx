// TextArea.tsx
import React, { useRef, useEffect } from 'react';
import styles from './TextArea.module.css';

interface TextAreaProps
    extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'as'> {
    label?: string;
    error?: boolean | string;
    helperText?: string;
    className?: string;
}

const TextArea: React.FC<TextAreaProps> = ({
                                               label,
                                               error,
                                               helperText,
                                               className = '',
                                               onChange,
                                               ...props
                                           }) => {
    const hasError = Boolean(error);
    const id = props.id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const ref = useRef<HTMLTextAreaElement>(null);





    return (
        <div className={styles.wrapper}>
            {label && (
                <label htmlFor={id} className={styles.label}>
                    {label}
                </label>
            )}
            <textarea
                id={id}
                ref={ref}
                className={`${styles.textarea} ${hasError ? styles.error : ''} ${className}`}
                aria-invalid={hasError}
                onChange={onChange}
                {...props}
            />
            {(hasError || helperText) && (
                <div className={styles.helperText}>{error || helperText}</div>
            )}
        </div>
    );
};

export default TextArea;