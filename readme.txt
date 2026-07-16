프로그램의 루트폴더가 되는 sec폴더는 C:\Users\user\Documents\workspace에 위치해야 합니다.

실행법: 

1. vscode를 실행합니다.
2.  C:\Users\user\Documents\workspace\sec폴더로 이동합니다.
3. vscode터미널을 2개띄웁니다.
4. 터미널1에서 npm run dev를 입력합니다.
5. 터미널 2에서 python -m uvicorn main:app --reload를 입력합니다.


🛠️ Node.js 및 npm 설치 방법
1. Node.js 다운로드 및 설치
Node.js 공식 홈페이지에 접속합니다.

초록색 버튼 중 LTS (Long Term Support, 안정적이고 권장되는 버전)를 클릭하여 설치 파일을 다운로드합니다.

다운로드한 설치 파일(.msi)을 실행합니다.

설치 마법사에서 특별히 설정을 변경할 필요 없이 Next를 계속 눌러 설치를 완료합니다. (이때 'Add to PATH' 옵션은 기본적으로 체크되어 있으니 그대로 두시면 됩니다.)

2. 터미널(PowerShell) 완전히 재실행 (★가장 중요)
설치가 끝난 후, 지금 열려 있는 PowerShell 창이나 VS Code 터미널에서는 여전히 npm 명령어를 인식하지 못합니다.

현재 열려 있는 모든 터미널 창과 VS Code를 완전히 종료한 후 다시 실행해 주세요.

3. 설치 완료 확인
새로 연 터미널 창에 아래 명령어들을 각각 입력하여 버전 번호가 정상적으로 출력되는지 확인합니다.

Bash
node -v
npm -v
성능 팁: 버전 번호(예: v20.x.x, 10.x.x)가 정상적으로 출력된다면 설치가 완벽하게 성공한 것입니다!

🏃‍♂️ 다시 프로젝트 실행하기
이제 원래 작업하시던 폴더로 다시 이동한 뒤 명령어를 실행하시면 정상적으로 작동할 것입니다.

Bash
cd C:\Users\user\Documents\workspace\sec
npm run dev
python -m uvicorn main:app --reload
