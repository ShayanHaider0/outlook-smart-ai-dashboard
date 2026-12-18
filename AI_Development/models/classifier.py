
import pandas as pd

from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression


def train_classifier():

    dataset_path = "data/training_emails.csv"

    data = pd.read_csv(dataset_path)

    X = data["text"]
    y = data["label"]

    model = Pipeline([
        ("tfidf", TfidfVectorizer()),
        ("classifier", LogisticRegression(max_iter=1000))
    ])

    model.fit(X, y)

    return model


def classify_email(model, subject, body):

    email_text = subject + " " + body

    prediction = model.predict([email_text])

    return prediction[0]


if __name__ == "__main__":

    model = train_classifier()

    subject = "Project Review Meeting"
    body = "Let's meet tomorrow at 3 PM to discuss project progress."

    result = classify_email(model, subject, body)

    print("Predicted Category:", result)