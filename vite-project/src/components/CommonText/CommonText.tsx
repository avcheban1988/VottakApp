// CommonText.tsx

import React from 'react';
import { CommonTextProps } from './CommonText.props';
import styles from './CommonText.module.css';

const CommonText: React.FC<CommonTextProps> = ({ children, className }) => {
    return (
        <div className={`${styles.commonText} ${className || ''}`}>
            {children}
        </div>
    );
};

export default CommonText;
