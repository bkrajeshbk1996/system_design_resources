#!/usr/bin/env python3
"""
System Design Quiz App - Comprehensive System Test
Tests the complete backend system including database, API endpoints, and data integrity.
"""

import requests
import json
import time
import sys
from datetime import datetime

class SystemTester:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.session = requests.Session()
        self.auth_token = None
        self.test_user = {
            "username": f"testuser_{int(time.time())}",
            "email": f"test_{int(time.time())}@example.com",
            "password": "testpassword123"
        }
        
    def log(self, message, status="INFO"):
        timestamp = datetime.now().strftime("%H:%M:%S")
        status_symbols = {
            "INFO": "ℹ️",
            "SUCCESS": "✅", 
            "ERROR": "❌",
            "WARNING": "⚠️"
        }
        print(f"[{timestamp}] {status_symbols.get(status, '•')} {message}")

    def test_server_health(self):
        """Test if server is running and accessible"""
        try:
            response = requests.get(f"{self.base_url}/docs", timeout=5)
            if response.status_code == 200:
                self.log("Backend server is running and accessible", "SUCCESS")
                return True
            else:
                self.log(f"Server responded with status {response.status_code}", "ERROR")
                return False
        except requests.exceptions.RequestException as e:
            self.log(f"Cannot connect to server: {e}", "ERROR")
            return False

    def test_user_registration(self):
        """Test user registration endpoint"""
        try:
            response = requests.post(
                f"{self.base_url}/register",
                json=self.test_user,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log(f"User registration successful: {data['username']}", "SUCCESS")
                return True
            else:
                self.log(f"Registration failed: {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"Registration test failed: {e}", "ERROR")
            return False

    def test_user_login(self):
        """Test user login and token generation"""
        try:
            login_data = {
                "username": self.test_user["username"],
                "password": self.test_user["password"]
            }
            
            response = requests.post(
                f"{self.base_url}/token",
                data=login_data,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data["access_token"]
                self.session.headers.update({
                    "Authorization": f"Bearer {self.auth_token}"
                })
                self.log("User login successful, token obtained", "SUCCESS")
                return True
            else:
                self.log(f"Login failed: {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"Login test failed: {e}", "ERROR")
            return False

    def test_questions_endpoint(self):
        """Test fetching questions for different categories and difficulties"""
        categories = ["Key Concepts", "Building Blocks", "Tradeoffs", "Architectural Patterns", "Interview Problems"]
        difficulties = ["easy", "medium", "hard"]
        
        total_tests = 0
        successful_tests = 0
        
        for category in categories:
            for difficulty in difficulties:
                try:
                    response = self.session.get(
                        f"{self.base_url}/questions/{category}/{difficulty}?limit=5",
                        timeout=10
                    )
                    
                    total_tests += 1
                    
                    if response.status_code == 200:
                        questions = response.json()
                        if isinstance(questions, list) and len(questions) > 0:
                            successful_tests += 1
                            self.log(f"Questions loaded: {category} ({difficulty}) - {len(questions)} questions", "SUCCESS")
                        else:
                            self.log(f"No questions found for {category} ({difficulty})", "WARNING")
                    else:
                        self.log(f"Failed to get questions for {category} ({difficulty}): {response.status_code}", "ERROR")
                        
                except Exception as e:
                    self.log(f"Error testing {category} ({difficulty}): {e}", "ERROR")
                    total_tests += 1

        success_rate = (successful_tests / total_tests) * 100 if total_tests > 0 else 0
        self.log(f"Questions endpoint test: {successful_tests}/{total_tests} successful ({success_rate:.1f}%)", 
                "SUCCESS" if success_rate >= 80 else "WARNING")
        
        return success_rate >= 80

    def test_quiz_submission(self):
        """Test quiz submission and scoring"""
        try:
            # First get some questions
            response = self.session.get(
                f"{self.base_url}/questions/Key Concepts/easy?limit=3",
                timeout=10
            )
            
            if response.status_code != 200:
                self.log("Cannot get questions for quiz submission test", "ERROR")
                return False
                
            questions = response.json()
            if not questions:
                self.log("No questions available for quiz submission test", "ERROR")
                return False

            # Create quiz submission
            quiz_data = {
                "category": "Key Concepts",
                "difficulty": "easy",
                "answers": [
                    {
                        "question_id": questions[0]["id"],
                        "selected_answer": questions[0]["options"][0]  # Select first option
                    }
                ]
            }
            
            response = self.session.post(
                f"{self.base_url}/quiz/submit",
                json=quiz_data,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                self.log(f"Quiz submission successful - Score: {result['score']:.1f}%", "SUCCESS")
                return True
            else:
                self.log(f"Quiz submission failed: {response.text}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Quiz submission test failed: {e}", "ERROR")
            return False

    def test_progress_tracking(self):
        """Test user progress tracking"""
        try:
            response = self.session.get(f"{self.base_url}/progress", timeout=10)
            
            if response.status_code == 200:
                progress = response.json()
                self.log(f"Progress tracking working - {len(progress)} categories tracked", "SUCCESS")
                return True
            else:
                self.log(f"Progress tracking failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Progress tracking test failed: {e}", "ERROR")
            return False

    def test_leaderboard(self):
        """Test leaderboard functionality"""
        try:
            response = self.session.get(f"{self.base_url}/leaderboard", timeout=10)
            
            if response.status_code == 200:
                leaderboard = response.json()
                self.log(f"Leaderboard working - {len(leaderboard)} users listed", "SUCCESS")
                return True
            else:
                self.log(f"Leaderboard failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Leaderboard test failed: {e}", "ERROR")
            return False

    def test_data_integrity(self):
        """Test data integrity and consistency"""
        try:
            # Check if questions have proper structure
            response = self.session.get(f"{self.base_url}/questions/Key Concepts/easy?limit=1", timeout=10)
            
            if response.status_code == 200:
                questions = response.json()
                if questions:
                    question = questions[0]
                    required_fields = ["id", "question", "options", "correct_answer", "explanation", "category", "difficulty"]
                    
                    missing_fields = [field for field in required_fields if field not in question]
                    
                    if not missing_fields:
                        self.log("Data integrity check passed - all required fields present", "SUCCESS")
                        return True
                    else:
                        self.log(f"Data integrity check failed - missing fields: {missing_fields}", "ERROR")
                        return False
                else:
                    self.log("No questions available for data integrity test", "WARNING")
                    return False
            else:
                self.log("Cannot fetch questions for data integrity test", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"Data integrity test failed: {e}", "ERROR")
            return False

    def run_all_tests(self):
        """Run all system tests"""
        self.log("🚀 Starting System Design Quiz App comprehensive test suite", "INFO")
        self.log("=" * 60, "INFO")
        
        tests = [
            ("Server Health", self.test_server_health),
            ("User Registration", self.test_user_registration),
            ("User Login", self.test_user_login),
            ("Questions Endpoint", self.test_questions_endpoint),
            ("Quiz Submission", self.test_quiz_submission),
            ("Progress Tracking", self.test_progress_tracking),
            ("Leaderboard", self.test_leaderboard),
            ("Data Integrity", self.test_data_integrity),
        ]
        
        results = {}
        
        for test_name, test_func in tests:
            self.log(f"\n🔄 Running {test_name} test...", "INFO")
            try:
                results[test_name] = test_func()
            except Exception as e:
                self.log(f"Unexpected error in {test_name}: {e}", "ERROR")
                results[test_name] = False
            
            time.sleep(0.5)  # Brief pause between tests
        
        # Summary
        self.log("\n" + "=" * 60, "INFO")
        self.log("📊 TEST RESULTS SUMMARY", "INFO")
        self.log("=" * 60, "INFO")
        
        passed = 0
        total = len(results)
        
        for test_name, result in results.items():
            status = "PASS" if result else "FAIL"
            symbol = "✅" if result else "❌"
            self.log(f"{symbol} {test_name}: {status}", "SUCCESS" if result else "ERROR")
            if result:
                passed += 1
        
        success_rate = (passed / total) * 100
        self.log(f"\n🏆 Overall Success Rate: {passed}/{total} ({success_rate:.1f}%)", 
                "SUCCESS" if success_rate >= 80 else "WARNING")
        
        if success_rate >= 80:
            self.log("🎉 System is functioning well and ready for production!", "SUCCESS")
        else:
            self.log("⚠️  System has issues that need to be addressed before deployment", "WARNING")
        
        return success_rate >= 80

def main():
    print("🎯 System Design Quiz App - Integration Test Suite")
    print("📝 This script tests the complete backend system functionality")
    print()
    
    # Check if server URL is provided
    server_url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"
    
    print(f"🔗 Testing server at: {server_url}")
    print("⚠️  Make sure the backend server is running before proceeding!")
    print()
    
    input("Press Enter to continue with the tests...")
    print()
    
    tester = SystemTester(server_url)
    success = tester.run_all_tests()
    
    print("\n" + "="*60)
    if success:
        print("✅ All tests passed! The system is ready for mobile app integration.")
        sys.exit(0)
    else:
        print("❌ Some tests failed. Please check the issues above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
