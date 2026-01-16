#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
HWP 파일을 PDF로 변환하는 스크립트
Windows에서 한글(HWP) 애플리케이션의 COM 인터페이스를 사용합니다.
"""

import os
import sys
import win32com.client
from pathlib import Path


def hwp_to_pdf(hwp_path: str, pdf_path: str = None) -> str:
    """
    HWP 파일을 PDF로 변환합니다.
    
    Args:
        hwp_path: HWP 파일 경로
        pdf_path: 출력 PDF 파일 경로 (None이면 자동 생성)
    
    Returns:
        생성된 PDF 파일 경로
    """
    hwp_path = Path(hwp_path).resolve()
    
    if not hwp_path.exists():
        raise FileNotFoundError(f"HWP 파일을 찾을 수 없습니다: {hwp_path}")
    
    if pdf_path is None:
        pdf_path = hwp_path.with_suffix('.pdf')
    else:
        pdf_path = Path(pdf_path).resolve()
    
    try:
        # 한글 애플리케이션 COM 객체 생성
        hwp = win32com.client.Dispatch("HWPFrame.HwpObject")
        
        # 보안 설정 (파일 열기/저장 시 경고 창 비활성화)
        hwp.XHwpWindows.Item(0).Visible = False
        
        # HWP 파일 열기
        hwp.Open(str(hwp_path))
        
        # PDF로 저장
        hwp.SaveAs(str(pdf_path), "PDF")
        
        # 파일 닫기
        hwp.Quit()
        
        print(f"변환 완료: {hwp_path.name} -> {pdf_path.name}")
        return str(pdf_path)
        
    except Exception as e:
        # 에러 발생 시 한글 애플리케이션 종료 시도
        try:
            hwp.Quit()
        except:
            pass
        
        error_msg = f"변환 중 오류 발생: {str(e)}"
        print(error_msg, file=sys.stderr)
        
        # 한글이 설치되지 않은 경우 대체 방법 시도
        if "HWPFrame" in str(e) or "COM" in str(e):
            print("\n한글 애플리케이션이 설치되어 있지 않거나 COM 인터페이스를 사용할 수 없습니다.")
            print("대체 방법을 시도합니다...")
            return try_alternative_method(hwp_path, pdf_path)
        
        raise


def try_alternative_method(hwp_path: Path, pdf_path: Path) -> str:
    """
    대체 변환 방법을 시도합니다.
    한글 뷰어나 다른 도구를 사용합니다.
    """
    print("대체 방법: 한글 뷰어를 통한 변환을 시도합니다...")
    
    # 한글 뷰어 COM 인터페이스 시도
    try:
        hwp = win32com.client.Dispatch("HWPFrame.HwpObject.1")
        hwp.XHwpWindows.Item(0).Visible = False
        hwp.Open(str(hwp_path))
        hwp.SaveAs(str(pdf_path), "PDF")
        hwp.Quit()
        print(f"변환 완료: {hwp_path.name} -> {pdf_path.name}")
        return str(pdf_path)
    except Exception as e:
        print(f"대체 방법도 실패했습니다: {str(e)}", file=sys.stderr)
        raise RuntimeError(
            "HWP를 PDF로 변환할 수 없습니다. "
            "한글(HWP) 애플리케이션이 설치되어 있는지 확인하세요."
        )


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python hwp-to-pdf.py <HWP파일경로> [PDF출력경로]")
        sys.exit(1)
    
    hwp_file = sys.argv[1]
    pdf_file = sys.argv[2] if len(sys.argv) > 2 else None
    
    try:
        result = hwp_to_pdf(hwp_file, pdf_file)
        print(f"\n성공: {result}")
        sys.exit(0)
    except Exception as e:
        print(f"\n오류: {str(e)}", file=sys.stderr)
        sys.exit(1)
