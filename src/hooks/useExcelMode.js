import { useState, useEffect } from 'react';

const useExcelMode = () => {
  const [isExcelMode, setIsExcelMode] = useState(false);

  useEffect(() => {
    console.log('=== useExcelMode DEBUG ===');
    
    // URL parametrelerini kontrol et
    const urlParams = new URLSearchParams(window.location.search);
    const excelParam = urlParams.get('excel');
    const modeParam = urlParams.get('mode');
    
    console.log('Excel param:', excelParam);
    console.log('Mode param:', modeParam);
    console.log('Current URL:', window.location.href);
    
    // iframe içinde olup olmadığını kontrol et
    const isInIframe = window.parent !== window;
    console.log('Is in iframe:', isInIframe);
    
    // Office.js varlığını kontrol et
    const hasOfficeJs = typeof window.Office !== 'undefined';
    console.log('Has Office.js:', hasOfficeJs);
    
    // Taskpane.html'den mi geliyoruz kontrol et
    const isTaskpane = window.location.pathname.includes('taskpane.html');
    console.log('Is taskpane:', isTaskpane);
    
    // Excel Add-in modu kontrolü
    const bodyHasExcelClass = document.body.classList.contains('excel-mode');
    console.log('Body has excel-mode class:', bodyHasExcelClass);
    
    // Çoklu kontrol ile Excel modunu belirle
    const shouldBeExcelMode = (
      excelParam === 'true' ||
      modeParam === 'addin' ||
      isInIframe ||
      isTaskpane ||
      bodyHasExcelClass ||
      (hasOfficeJs && window.Office?.context)
    );
    
    console.log('Should be Excel mode:', shouldBeExcelMode);
    
    setIsExcelMode(shouldBeExcelMode);
    
    // Excel modunu body class'a ekle
    if (shouldBeExcelMode) {
      document.body.classList.add('excel-mode');
      console.log('✅ Excel mode activated');
    } else {
      document.body.classList.remove('excel-mode');
      console.log('❌ Excel mode deactivated');
    }
    
    console.log('=== END useExcelMode DEBUG ===');
  }, []);

  return isExcelMode;
};

export default useExcelMode;