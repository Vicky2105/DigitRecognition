import torch
import torch.nn as nn
from torch.utils.data import DataLoader,random_split
from torchvision import transforms,datasets
from sklearn.metrics import confusion_matrix
class CNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv1=nn.Conv2d(1,16,kernel_size=3,padding=1)
        self.conv2=nn.Conv2d(16,32,kernel_size=3,padding=1)
        self.pool=nn.MaxPool2d(2,2)
        self.fc1=nn.Linear(32*7*7,128)
        self.fc2=nn.Linear(128,10)
    def forward(self,x):
        x=x.view(-1,1,28,28)
        x=torch.relu(self.conv1(x))
        x=self.pool(x)
        x=torch.relu(self.conv2(x))
        x=self.pool(x)
        x=x.view(-1,32*7*7)
        x=torch.relu(self.fc1(x))
        x=self.fc2(x)
        return x 

