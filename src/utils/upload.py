import os
import time

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

from ..exceptions import PipelineError


def post_to_tiktok(
    video_path: str,
    hashtags: list,
    caption: str,
    email: str,
    password: str
) -> None:
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,800")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    driver = webdriver.Chrome(options=options)

    try:
        driver.get("https://www.tiktok.com/login/phone-or-email/email")
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located(
                (By.CSS_SELECTOR, "input[name='username']")
            )
        ).send_keys(email)
        driver.find_element(
            By.CSS_SELECTOR, "input[name='password']"
        ).send_keys(password)
        driver.find_element(
            By.CSS_SELECTOR, "button[type='submit']"
        ).click()
        time.sleep(5)

        driver.get("https://www.tiktok.com/upload")
        upload_btn = WebDriverWait(driver, 30).until(
            EC.presence_of_element_located(
                (By.CSS_SELECTOR, "input[type='file']")
            )
        )
        upload_btn.send_keys(os.path.abspath(video_path))

        caption_box = WebDriverWait(driver, 30).until(
            EC.presence_of_element_located(
                (By.CSS_SELECTOR, "[data-e2e='post-input']")
            )
        )
        tags = " ".join([f"#{h}" for h in hashtags])
        caption_box.send_keys(f"{caption} {tags}")

        publish_btn = WebDriverWait(driver, 30).until(
            EC.element_to_be_clickable(
                (By.XPATH, "//button[contains(., 'Post')]")
            )
        )
        publish_btn.click()
        time.sleep(10)

    except Exception as exc:
        raise PipelineError(f"Erro no upload TikTok: {exc}") from exc
    finally:
        driver.quit()
